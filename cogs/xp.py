"""XP & Leveling Core Cog - Hybrid Commands"""

from __future__ import annotations

import random
import time
from typing import Optional

import discord
from discord import app_commands
from discord.ext import commands

from config import Config
from database import Database
from utils.canvas import generate_rank_card, generate_leaderboard_card, generate_levelup_card
from utils.emojis import Emojis
from utils.helpers import (
    xp_for_level,
    xp_to_next_level,
    level_from_xp,
    format_number,
    progress_bar,
    rank_tier_color,
    safe_send,
)
from utils.logger import get_logger

log = get_logger("cogs.xp")


class XPSystem(commands.Cog, name="XP & Leveling"):

    def __init__(self, bot: commands.Bot) -> None:
        self.bot = bot
        self.db = Database.get_instance()
        self._cooldowns: dict[tuple[str, str], float] = {}
        self._no_prefix_commands = {
            "rank": self._rank_logic,
            "r": self._rank_logic,
            "level": self._rank_logic,
            "leaderboard": self._leaderboard_logic,
            "lb": self._leaderboard_logic,
            "top": self._leaderboard_logic,
            "xpinfo": self._xpinfo_logic,
        }

    @commands.Cog.listener()
    async def on_message(self, message: discord.Message) -> None:
        if message.author.bot or not message.guild:
            return

        content_lower = message.content.strip().lower()
        if content_lower in self._no_prefix_commands:
            handler = self._no_prefix_commands[content_lower]
            await handler(message)
            return

        guild_id = str(message.guild.id)
        user_id = str(message.author.id)

        config = await self.db.get_guild_config(guild_id)

        if not config.get("xp_enabled", True):
            return
        if str(message.channel.id) in config.get("ignored_channels", []):
            return

        author_role_ids = {str(r.id) for r in message.author.roles}
        if author_role_ids & set(config.get("ignored_roles", [])):
            return

        cooldown = config.get("cooldown", Config.DEFAULT_COOLDOWN)
        cache_key = (user_id, guild_id)
        now = time.time()
        last_time = self._cooldowns.get(cache_key, 0)
        if now - last_time < cooldown:
            return
        self._cooldowns[cache_key] = now

        xp_min = config.get("xp_min", Config.DEFAULT_XP_MIN)
        xp_max = config.get("xp_max", Config.DEFAULT_XP_MAX)
        xp_gained = random.randint(xp_min, xp_max)

        boosters = config.get("boosters", [])
        max_multiplier = 1.0
        for booster in boosters:
            if booster["role_id"] in author_role_ids:
                max_multiplier = max(max_multiplier, booster.get("multiplier", 1.0))

        is_premium, premium_tier = await self.db.is_premium(guild_id)
        if is_premium and premium_tier:
            tier_data = Config.PREMIUM_TIERS.get(premium_tier, {})
            premium_mult = tier_data.get("xp_multiplier", 1.0)
            max_multiplier = max(max_multiplier, premium_mult)

        xp_gained = int(xp_gained * max_multiplier)

        user_data = await self.db.add_xp(user_id, guild_id, xp_gained)
        new_xp = user_data["xp"]
        old_level = user_data.get("level", 0)
        new_level = level_from_xp(new_xp)

        if new_level > old_level:
            await self.db.update_level(user_id, guild_id, new_level)
            await self._handle_level_up(message, config, new_level, old_level, premium_tier)

    async def _handle_level_up(self, message, config, new_level, old_level, premium_tier):
        guild = message.guild
        member = message.author

        if not config.get("levelup_enabled", True):
            return

        level_roles = config.get("level_roles", [])
        role_stack = config.get("role_stack", True)

        new_role_entry = None
        for lr in level_roles:
            if lr["level"] == new_level:
                new_role_entry = lr
                break

        if new_role_entry:
            new_role = guild.get_role(int(new_role_entry["role_id"]))
            if new_role:
                try:
                    if not role_stack:
                        all_level_role_ids = {int(lr["role_id"]) for lr in level_roles}
                        roles_to_remove = [r for r in member.roles if r.id in all_level_role_ids]
                        if roles_to_remove:
                            await member.remove_roles(*roles_to_remove, reason="Level-up role swap")
                    await member.add_roles(new_role, reason=f"Level {new_level}")
                except discord.Forbidden:
                    log.warning(f"Missing permissions for level role in {guild.name}")
                except discord.HTTPException as e:
                    log.error(f"Failed to assign level role: {e}")

        try:
            card_buffer = await generate_levelup_card(
                username=member.display_name,
                avatar_url=str(member.display_avatar.url),
                new_level=new_level,
                premium_tier=premium_tier,
            )
            file = discord.File(card_buffer, filename="levelup.png")
        except Exception as e:
            log.warning(f"Level-up card failed: {e}")
            file = None

        levelup_msg = config.get("levelup_message", Config.DEFAULT_LEVELUP_MSG)
        text = levelup_msg.format(user=member.mention, level=new_level, server=guild.name)

        embed = discord.Embed(description=text, color=Config.COLOR_SUCCESS)
        if file:
            embed.set_image(url="attachment://levelup.png")

        kwargs = {"embed": embed}
        if file:
            kwargs["file"] = file

        autodelete = config.get("levelup_autodelete", 10)
        delete_after = autodelete if autodelete > 0 else None

        if config.get("levelup_dm", False):
            await safe_send(member, delete_after=delete_after, **kwargs)
        else:
            channel_id = config.get("levelup_channel")
            if channel_id:
                channel = guild.get_channel(int(channel_id)) or message.channel
            else:
                channel = message.channel
            if channel:
                await safe_send(channel, delete_after=delete_after, **kwargs)

    async def _rank_logic(self, ctx_or_interaction, user: Optional[discord.Member] = None):
        if isinstance(ctx_or_interaction, discord.Interaction):
            member = user or ctx_or_interaction.user
            guild = ctx_or_interaction.guild
            await ctx_or_interaction.response.defer()
            respond = ctx_or_interaction.followup.send
        elif isinstance(ctx_or_interaction, discord.Message):
            member = ctx_or_interaction.author
            guild = ctx_or_interaction.guild
            respond = ctx_or_interaction.reply
        else:
            member = user or ctx_or_interaction.author
            guild = ctx_or_interaction.guild
            respond = ctx_or_interaction.reply

        if not guild:
            return

        guild_id = str(guild.id)
        user_id = str(member.id)

        user_data = await self.db.get_user(user_id, guild_id)
        rank = await self.db.get_rank(user_id, guild_id)
        level = user_data.get("level", 0)
        xp = user_data.get("xp", 0)
        needed = xp_to_next_level(level)
        current_in_level = xp - xp_for_level(level)
        needed_in_level = needed - xp_for_level(level)

        _, premium_tier = await self.db.is_premium(guild_id)

        config = await self.db.get_guild_config(guild_id)
        card_layout = config.get("card_layout")

        try:
            card = await generate_rank_card(
                username=member.display_name,
                discriminator=member.discriminator or "0",
                avatar_url=str(member.display_avatar.url),
                level=level,
                rank=rank,
                current_xp=max(current_in_level, 0),
                needed_xp=max(needed_in_level, 1),
                total_xp=xp,
                premium_tier=premium_tier,
                card_layout=card_layout,
                card_background=config.get("card_background"),
            )
            file = discord.File(card, filename="rank.png")
            embed = discord.Embed(color=rank_tier_color(rank))
            embed.set_image(url="attachment://rank.png")
            await respond(embed=embed, file=file)
        except Exception as e:
            log.error(f"Rank card failed: {e}")
            embed = discord.Embed(title=f"{Emojis.TROPHY} Rank Card", color=rank_tier_color(rank))
            embed.set_thumbnail(url=member.display_avatar.url)
            embed.add_field(name="User", value=member.mention, inline=True)
            embed.add_field(name="Rank", value=f"#{rank}", inline=True)
            embed.add_field(name="Level", value=str(level), inline=True)
            embed.add_field(name="XP", value=f"{format_number(max(current_in_level, 0))} / {format_number(max(needed_in_level, 1))}", inline=True)
            embed.add_field(name="Progress", value=progress_bar(max(current_in_level, 0), max(needed_in_level, 1)), inline=False)
            await respond(embed=embed)

    @commands.hybrid_command(name="rank", description="View your or another user's rank card", aliases=["r"])
    @app_commands.describe(user="The user to view (defaults to yourself)")
    async def rank_cmd(self, ctx: commands.Context, user: Optional[discord.Member] = None):
        await self._rank_logic(ctx, user)

    async def _leaderboard_logic(self, ctx_or_interaction):
        if isinstance(ctx_or_interaction, discord.Interaction):
            guild = ctx_or_interaction.guild
            await ctx_or_interaction.response.defer()
            respond = ctx_or_interaction.followup.send
        elif isinstance(ctx_or_interaction, discord.Message):
            guild = ctx_or_interaction.guild
            respond = ctx_or_interaction.reply
        else:
            guild = ctx_or_interaction.guild
            respond = ctx_or_interaction.reply

        if not guild:
            return

        guild_id = str(guild.id)
        top_users = await self.db.get_leaderboard(guild_id, limit=10)

        if not top_users:
            embed = discord.Embed(description=f"{Emojis.INFO} No XP data found yet. Start chatting!", color=Config.COLOR_INFO)
            await respond(embed=embed)
            return

        entries = []
        for i, user_data in enumerate(top_users):
            uid = int(user_data["user_id"])
            member = guild.get_member(uid)
            username = member.display_name if member else f"User#{uid}"
            avatar_url = str(member.display_avatar.url) if member else ""
            entries.append({"rank": i + 1, "username": username, "avatar_url": avatar_url, "xp": user_data.get("xp", 0), "level": user_data.get("level", 0)})

        try:
            card = await generate_leaderboard_card(guild_name=guild.name, entries=entries)
            file = discord.File(card, filename="leaderboard.png")
            embed = discord.Embed(color=Config.COLOR_PRIMARY)
            embed.set_image(url="attachment://leaderboard.png")
            await respond(embed=embed, file=file)
        except Exception as e:
            log.error(f"Leaderboard card failed: {e}")
            embed = discord.Embed(title=f"{Emojis.TROPHY} Leaderboard - {guild.name}", color=Config.COLOR_PRIMARY)
            lines = []
            for entry in entries:
                rank = entry["rank"]
                medal = {1: Emojis.GOLD, 2: Emojis.SILVER, 3: Emojis.BRONZE}.get(rank, f"`#{rank}`")
                lines.append(f"{medal} **{entry['username']}** — Level {entry['level']} • {format_number(entry['xp'])} XP")
            embed.description = "\n".join(lines)
            await respond(embed=embed)

    @commands.hybrid_command(name="leaderboard", description="View the server XP leaderboard", aliases=["lb", "top"])
    async def leaderboard_cmd(self, ctx: commands.Context):
        await self._leaderboard_logic(ctx)

    async def _xpinfo_logic(self, ctx_or_interaction):
        if isinstance(ctx_or_interaction, discord.Interaction):
            guild = ctx_or_interaction.guild
            await ctx_or_interaction.response.defer()
            respond = ctx_or_interaction.followup.send
        elif isinstance(ctx_or_interaction, discord.Message):
            guild = ctx_or_interaction.guild
            respond = ctx_or_interaction.reply
        else:
            guild = ctx_or_interaction.guild
            respond = ctx_or_interaction.reply

        if not guild:
            return

        config = await self.db.get_guild_config(str(guild.id))
        is_premium, tier = await self.db.is_premium(str(guild.id))

        embed = discord.Embed(title=f"{Emojis.BOOK} XP System Info", color=Config.COLOR_PRIMARY)
        embed.add_field(name=f"{Emojis.GEAR} Status", value=f"{'Enabled' if config.get('xp_enabled') else 'Disabled'}", inline=True)
        embed.add_field(name=f"{Emojis.XP} XP Range", value=f"{config.get('xp_min', 15)} - {config.get('xp_max', 25)}", inline=True)
        embed.add_field(name=f"{Emojis.COOLDOWN} Cooldown", value=f"{config.get('cooldown', 60)}s", inline=True)
        embed.add_field(name=f"{Emojis.CHART} Level Formula", value="`XP = 100 * (level ^ 1.5)`", inline=False)

        boosters = config.get("boosters", [])
        if boosters:
            boost_lines = []
            for b in boosters:
                role = guild.get_role(int(b["role_id"]))
                rname = role.mention if role else f"Unknown ({b['role_id']})"
                boost_lines.append(f"{rname} -> **{b['multiplier']}x**")
            embed.add_field(name=f"{Emojis.BOLT} Boosters", value="\n".join(boost_lines), inline=False)

        if is_premium:
            embed.add_field(name=f"{Emojis.DIAMOND} Premium", value=f"**{tier.upper()}** tier active", inline=True)

        embed.set_footer(text=guild.name, icon_url=guild.icon.url if guild.icon else None)
        await respond(embed=embed)

    @commands.hybrid_command(name="xpinfo", description="View XP system configuration", aliases=["xpi"])
    async def xpinfo_cmd(self, ctx: commands.Context):
        await self._xpinfo_logic(ctx)


async def setup(bot: commands.Bot) -> None:
    await bot.add_cog(XPSystem(bot))
