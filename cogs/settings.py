
from __future__ import annotations
from typing import Optional

import discord
from discord import app_commands
from discord.ext import commands

from config import Config
from database import Database
from utils.emojis import Emojis
from utils.helpers import format_number
from utils.logger import get_logger

log = get_logger("cogs.settings")


class SettingsCog(commands.Cog, name="Settings"):

    def __init__(self, bot: commands.Bot) -> None:
        self.bot = bot
        self.db = Database.get_instance()

    def _success(self, msg: str) -> discord.Embed:
        return discord.Embed(description=f"{Emojis.SUCCESS} {msg}", color=Config.COLOR_SUCCESS)

    def _error(self, msg: str) -> discord.Embed:
        return discord.Embed(description=f"{Emojis.ERROR} {msg}", color=Config.COLOR_ERROR)

    @commands.hybrid_group(name="levelup", description="Level-up notification settings", fallback="help")
    async def levelup_group(self, ctx: commands.Context):
        pass

    @levelup_group.command(name="channel", description="Set the level-up notification channel")
    @commands.has_permissions(manage_guild=True)
    async def levelup_channel(self, ctx: commands.Context, channel: discord.TextChannel):
        await self.db.update_guild_config(str(ctx.guild.id), {"levelup_channel": str(channel.id)})
        await ctx.reply(embed=self._success(f"Level-up channel set to {channel.mention}"), ephemeral=True)

    @levelup_group.command(name="message", description="Set the level-up message template")
    @app_commands.describe(text="Use {user}, {level}, {server} as placeholders")
    @commands.has_permissions(manage_guild=True)
    async def levelup_message(self, ctx: commands.Context, *, text: str):
        await self.db.update_guild_config(str(ctx.guild.id), {"levelup_message": text})
        preview = text.format(user=ctx.author.mention, level=5, server=ctx.guild.name)
        await ctx.reply(embed=self._success(f"Level-up message updated.\n\n**Preview:**\n{preview}"), ephemeral=True)

    @levelup_group.command(name="toggle", description="Toggle level-up notifications on/off")
    @commands.has_permissions(manage_guild=True)
    async def levelup_toggle(self, ctx: commands.Context):
        config = await self.db.get_guild_config(str(ctx.guild.id))
        new_val = not config.get("levelup_enabled", True)
        await self.db.update_guild_config(str(ctx.guild.id), {"levelup_enabled": new_val})
        await ctx.reply(embed=self._success(f"Level-up notifications **{'enabled' if new_val else 'disabled'}**"), ephemeral=True)

    @levelup_group.command(name="dm", description="Toggle level-up DM notifications")
    @commands.has_permissions(manage_guild=True)
    async def levelup_dm(self, ctx: commands.Context):
        config = await self.db.get_guild_config(str(ctx.guild.id))
        new_val = not config.get("levelup_dm", False)
        await self.db.update_guild_config(str(ctx.guild.id), {"levelup_dm": new_val})
        await ctx.reply(embed=self._success(f"Level-up DMs **{'enabled' if new_val else 'disabled'}**"), ephemeral=True)

    @levelup_group.command(name="autodelete", description="Set auto-delete timer for level-up messages (0 = off)")
    @app_commands.describe(seconds="Seconds before auto-delete (0 to disable)")
    @commands.has_permissions(manage_guild=True)
    async def levelup_autodelete(self, ctx: commands.Context, seconds: int):
        if seconds < 0:
            return await ctx.reply(embed=self._error("Seconds must be 0 or greater."), ephemeral=True)
        await self.db.update_guild_config(str(ctx.guild.id), {"levelup_autodelete": seconds})
        if seconds == 0:
            await ctx.reply(embed=self._success("Level-up auto-delete **disabled**"), ephemeral=True)
        else:
            await ctx.reply(embed=self._success(f"Level-up messages will auto-delete after **{seconds}s**"), ephemeral=True)

    @commands.hybrid_group(name="xp", description="XP system settings", fallback="help")
    async def xp_group(self, ctx: commands.Context):
        pass

    @xp_group.command(name="rate", description="Set the min and max XP per message")
    @app_commands.describe(min_xp="Minimum XP", max_xp="Maximum XP")
    @commands.has_permissions(manage_guild=True)
    async def xp_rate(self, ctx: commands.Context, min_xp: int, max_xp: int):
        if min_xp < 0 or max_xp < 0:
            return await ctx.reply(embed=self._error("XP values must be non-negative."), ephemeral=True)
        if min_xp > max_xp:
            return await ctx.reply(embed=self._error("Min cannot be greater than max."), ephemeral=True)
        await self.db.update_guild_config(str(ctx.guild.id), {"xp_min": min_xp, "xp_max": max_xp})
        await ctx.reply(embed=self._success(f"XP range set to **{min_xp}** - **{max_xp}**"), ephemeral=True)

    @xp_group.command(name="cooldown", description="Set the XP cooldown in seconds")
    @app_commands.describe(seconds="Cooldown duration in seconds")
    @commands.has_permissions(manage_guild=True)
    async def xp_cooldown(self, ctx: commands.Context, seconds: int):
        if seconds < 0:
            return await ctx.reply(embed=self._error("Cooldown must be non-negative."), ephemeral=True)
        await self.db.update_guild_config(str(ctx.guild.id), {"cooldown": seconds})
        await ctx.reply(embed=self._success(f"XP cooldown set to **{seconds}** seconds"), ephemeral=True)

    @xp_group.command(name="ignorechannel", description="Toggle a channel as XP-ignored")
    @app_commands.describe(channel="Channel to toggle")
    @commands.has_permissions(manage_guild=True)
    async def xp_ignorechannel(self, ctx: commands.Context, channel: discord.TextChannel):
        guild_id = str(ctx.guild.id)
        config = await self.db.get_guild_config(guild_id)
        ignored = config.get("ignored_channels", [])
        ch_id = str(channel.id)
        if ch_id in ignored:
            await self.db.remove_from_guild_array(guild_id, "ignored_channels", ch_id)
            await ctx.reply(embed=self._success(f"{channel.mention} is no longer ignored for XP"), ephemeral=True)
        else:
            await self.db.add_to_guild_array(guild_id, "ignored_channels", ch_id)
            await ctx.reply(embed=self._success(f"{channel.mention} is now ignored for XP"), ephemeral=True)

    @xp_group.command(name="ignorerole", description="Toggle a role as XP-ignored")
    @app_commands.describe(role="Role to toggle")
    @commands.has_permissions(manage_guild=True)
    async def xp_ignorerole(self, ctx: commands.Context, role: discord.Role):
        guild_id = str(ctx.guild.id)
        config = await self.db.get_guild_config(guild_id)
        ignored = config.get("ignored_roles", [])
        role_id = str(role.id)
        if role_id in ignored:
            await self.db.remove_from_guild_array(guild_id, "ignored_roles", role_id)
            await ctx.reply(embed=self._success(f"{role.mention} is no longer ignored for XP"), ephemeral=True)
        else:
            await self.db.add_to_guild_array(guild_id, "ignored_roles", role_id)
            await ctx.reply(embed=self._success(f"{role.mention} is now ignored for XP"), ephemeral=True)

    @xp_group.command(name="booster", description="Set an XP multiplier for a role")
    @app_commands.describe(role="Role to boost", multiplier="XP multiplier (e.g. 1.5, 2.0)")
    @commands.has_permissions(manage_guild=True)
    async def xp_booster(self, ctx: commands.Context, role: discord.Role, multiplier: float):
        if multiplier < 1.0:
            return await ctx.reply(embed=self._error("Multiplier must be at least 1.0"), ephemeral=True)
        guild_id = str(ctx.guild.id)
        config = await self.db.get_guild_config(guild_id)
        boosters = [b for b in config.get("boosters", []) if b["role_id"] != str(role.id)]
        if multiplier > 1.0:
            boosters.append({"role_id": str(role.id), "multiplier": multiplier})
        await self.db.update_guild_config(guild_id, {"boosters": boosters})
        if multiplier > 1.0:
            await ctx.reply(embed=self._success(f"{role.mention} now gives **{multiplier}x** XP"), ephemeral=True)
        else:
            await ctx.reply(embed=self._success(f"Booster removed from {role.mention}"), ephemeral=True)

    @xp_group.command(name="enable", description="Enable XP system")
    @commands.has_permissions(manage_guild=True)
    async def xp_enable(self, ctx: commands.Context):
        await self.db.update_guild_config(str(ctx.guild.id), {"xp_enabled": True})
        await ctx.reply(embed=self._success("XP system **enabled**"), ephemeral=True)

    @xp_group.command(name="disable", description="Disable XP system")
    @commands.has_permissions(manage_guild=True)
    async def xp_disable(self, ctx: commands.Context):
        await self.db.update_guild_config(str(ctx.guild.id), {"xp_enabled": False})
        await ctx.reply(embed=self._success("XP system **disabled**"), ephemeral=True)

    @commands.hybrid_group(name="levelrole", description="Level role reward settings", fallback="list")
    async def levelrole_group(self, ctx: commands.Context):
        pass

    @levelrole_group.command(name="add", description="Add a level role reward")
    @app_commands.describe(level="Level to assign the role at", role="Role to assign")
    @commands.has_permissions(manage_guild=True)
    async def levelrole_add(self, ctx: commands.Context, level: int, role: discord.Role):
        if level < 1:
            return await ctx.reply(embed=self._error("Level must be at least 1."), ephemeral=True)
        guild_id = str(ctx.guild.id)
        config = await self.db.get_guild_config(guild_id)
        level_roles = [lr for lr in config.get("level_roles", []) if lr["level"] != level]
        level_roles.append({"level": level, "role_id": str(role.id)})
        level_roles.sort(key=lambda x: x["level"])
        await self.db.update_guild_config(guild_id, {"level_roles": level_roles})
        await ctx.reply(embed=self._success(f"Level **{level}** -> {role.mention}"), ephemeral=True)

    @levelrole_group.command(name="remove", description="Remove a level role reward")
    @app_commands.describe(level="Level to remove the role from")
    @commands.has_permissions(manage_guild=True)
    async def levelrole_remove(self, ctx: commands.Context, level: int):
        guild_id = str(ctx.guild.id)
        config = await self.db.get_guild_config(guild_id)
        level_roles = config.get("level_roles", [])
        new_roles = [lr for lr in level_roles if lr["level"] != level]
        if len(new_roles) == len(level_roles):
            return await ctx.reply(embed=self._error(f"No role found for level {level}."), ephemeral=True)
        await self.db.update_guild_config(guild_id, {"level_roles": new_roles})
        await ctx.reply(embed=self._success(f"Removed level role for level **{level}**"), ephemeral=True)

    @levelrole_group.command(name="stack", description="Toggle role stacking on/off")
    @app_commands.describe(enabled="ON = keep all previous roles, OFF = replace")
    @app_commands.choices(enabled=[app_commands.Choice(name="ON", value="on"), app_commands.Choice(name="OFF", value="off")])
    @commands.has_permissions(manage_guild=True)
    async def levelrole_stack(self, ctx: commands.Context, enabled: str):
        val = enabled.lower() == "on"
        await self.db.update_guild_config(str(ctx.guild.id), {"role_stack": val})
        await ctx.reply(embed=self._success(f"Role stacking set to **{'ON' if val else 'OFF'}**"), ephemeral=True)

    @commands.hybrid_command(name="config", description="View the full server configuration", aliases=["settings"])
    @commands.has_permissions(manage_guild=True)
    async def config_view(self, ctx: commands.Context):
        guild = ctx.guild
        if not guild:
            return

        config = await self.db.get_guild_config(str(guild.id))
        is_premium, tier = await self.db.is_premium(str(guild.id))

        embed = discord.Embed(title=f"{Emojis.GEAR} Server Configuration", color=Config.COLOR_PRIMARY)

        embed.add_field(
            name=f"{Emojis.XP} XP System",
            value=f"**Status:** {'Enabled' if config.get('xp_enabled') else 'Disabled'}\n**Range:** {config.get('xp_min', 15)} - {config.get('xp_max', 25)} XP\n**Cooldown:** {config.get('cooldown', 60)}s",
            inline=True,
        )

        lu_channel = config.get("levelup_channel")
        ch_mention = f"<#{lu_channel}>" if lu_channel else "Current channel"
        autodel = config.get("levelup_autodelete", 10)
        autodel_text = f"{autodel}s" if autodel > 0 else "OFF"
        embed.add_field(
            name=f"{Emojis.LEVEL_UP} Level-Up",
            value=f"**Notifications:** {'ON' if config.get('levelup_enabled') else 'OFF'}\n**Channel:** {ch_mention}\n**DM:** {'ON' if config.get('levelup_dm') else 'OFF'}\n**Auto-Delete:** {autodel_text}",
            inline=True,
        )

        ignored_ch = config.get("ignored_channels", [])
        ignored_r = config.get("ignored_roles", [])
        embed.add_field(name=f"{Emojis.LOCK} Ignored", value=f"**Channels:** {len(ignored_ch)}\n**Roles:** {len(ignored_r)}", inline=True)

        boosters = config.get("boosters", [])
        boost_text = "\n".join(f"<@&{b['role_id']}> -> **{b['multiplier']}x**" for b in boosters) if boosters else "None"
        embed.add_field(name=f"{Emojis.BOLT} Boosters", value=boost_text, inline=False)

        level_roles = config.get("level_roles", [])
        if level_roles:
            lr_text = "\n".join(f"Level **{lr['level']}** -> <@&{lr['role_id']}>" for lr in sorted(level_roles, key=lambda x: x["level"])[:10])
            if len(level_roles) > 10:
                lr_text += f"\n*...and {len(level_roles) - 10} more*"
        else:
            lr_text = "None"
        stack = config.get("role_stack", True)
        embed.add_field(name=f"{Emojis.ROLE} Level Roles (Stack: {'ON' if stack else 'OFF'})", value=lr_text, inline=False)

        if is_premium:
            embed.add_field(name=f"{Emojis.DIAMOND} Premium", value=f"**{tier.upper()}** tier active", inline=True)

        embed.set_footer(text=guild.name, icon_url=guild.icon.url if guild.icon else None)
        await ctx.reply(embed=embed)


async def setup(bot: commands.Bot) -> None:
    await bot.add_cog(SettingsCog(bot))
