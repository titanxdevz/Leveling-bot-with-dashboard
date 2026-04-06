
from __future__ import annotations
from datetime import datetime, timezone, timedelta
from typing import Optional

import discord
from discord import app_commands
from discord.ext import commands

from config import Config
from database import Database
from utils.emojis import Emojis
from utils.logger import get_logger

log = get_logger("cogs.premium")


class PremiumCog(commands.Cog, name="Premium"):

    def __init__(self, bot: commands.Bot) -> None:
        self.bot = bot
        self.db = Database.get_instance()

    def _success(self, msg: str) -> discord.Embed:
        return discord.Embed(description=f"{Emojis.SUCCESS} {msg}", color=Config.COLOR_PREMIUM)

    def _error(self, msg: str) -> discord.Embed:
        return discord.Embed(description=f"{Emojis.ERROR} {msg}", color=Config.COLOR_ERROR)

    @commands.hybrid_group(name="premium", description="Premium system management", fallback="status")
    async def premium_group(self, ctx: commands.Context):
        pass

    @premium_group.command(name="activate", description="Activate premium for a guild (Owner only)")
    @app_commands.describe(guild_id="Target guild ID", tier="Premium tier", days="Duration in days (0 = permanent)")
    @app_commands.choices(tier=[
        app_commands.Choice(name="Bronze", value="bronze"),
        app_commands.Choice(name="Silver", value="silver"),
        app_commands.Choice(name="Gold", value="gold"),
    ])
    async def premium_activate(self, ctx: commands.Context, guild_id: str, tier: str, days: int = 30):
        if ctx.author.id not in Config.OWNER_IDS:
            return await ctx.reply(embed=self._error("Only bot owners can use this command."), ephemeral=True)

        expires = None
        if days > 0:
            expires = datetime.now(timezone.utc) + timedelta(days=days)

        await self.db.set_premium(str(ctx.author.id), guild_id, tier, expires)
        tier_info = Config.PREMIUM_TIERS.get(tier, {})
        duration = f"{days} days" if days > 0 else "Permanent"

        embed = discord.Embed(title=f"{Emojis.DIAMOND} Premium Activated", color=Config.COLOR_PREMIUM)
        embed.add_field(name="Guild", value=guild_id, inline=True)
        embed.add_field(name="Tier", value=f"**{tier.upper()}**", inline=True)
        embed.add_field(name="Duration", value=duration, inline=True)
        embed.add_field(name="Features", value=f"XP Multiplier: **{tier_info.get('xp_multiplier', 1.0)}x**\nCustom Background: **{'Yes' if tier_info.get('custom_bg') else 'No'}**\nPriority Support: **{'Yes' if tier_info.get('priority_support') else 'No'}**", inline=False)
        await ctx.reply(embed=embed, ephemeral=True)

    @premium_group.command(name="deactivate", description="Deactivate premium (Owner only)")
    @app_commands.describe(user_id="User ID of the premium holder")
    async def premium_deactivate(self, ctx: commands.Context, user_id: str):
        if ctx.author.id not in Config.OWNER_IDS:
            return await ctx.reply(embed=self._error("Only bot owners can use this command."), ephemeral=True)
        await self.db.remove_premium(user_id)
        await ctx.reply(embed=self._success(f"Premium removed for user `{user_id}`"), ephemeral=True)

    @premium_group.command(name="tiers", description="View all premium tiers and benefits")
    async def premium_tiers(self, ctx: commands.Context):
        embed = discord.Embed(title=f"{Emojis.DIAMOND} Premium Tiers", description="Upgrade your server with premium XP benefits.", color=Config.COLOR_PREMIUM)
        for tier_name, tier_data in Config.PREMIUM_TIERS.items():
            icon = {"bronze": Emojis.BRONZE, "silver": Emojis.SILVER, "gold": Emojis.GOLD}.get(tier_name, Emojis.SPARKLE)
            embed.add_field(
                name=f"{icon} {tier_name.upper()}",
                value=f"XP Multiplier: **{tier_data['xp_multiplier']}x**\nCustom Background: **{'Yes' if tier_data['custom_bg'] else 'No'}**\nPriority Support: **{'Yes' if tier_data['priority_support'] else 'No'}**",
                inline=True,
            )
        await ctx.reply(embed=embed)


async def setup(bot: commands.Bot) -> None:
    await bot.add_cog(PremiumCog(bot))
