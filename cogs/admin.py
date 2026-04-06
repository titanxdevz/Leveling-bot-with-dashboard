
from __future__ import annotations
from typing import Optional

import discord
from discord import app_commands
from discord.ext import commands

from config import Config
from database import Database
from utils.emojis import Emojis
from utils.helpers import format_number, level_from_xp
from utils.logger import get_logger

log = get_logger("cogs.admin")


class AdminCog(commands.Cog, name="Admin XP Control"):

    def __init__(self, bot: commands.Bot) -> None:
        self.bot = bot
        self.db = Database.get_instance()

    def _success(self, desc: str) -> discord.Embed:
        return discord.Embed(description=f"{Emojis.SUCCESS} {desc}", color=Config.COLOR_SUCCESS)

    def _error(self, desc: str) -> discord.Embed:
        return discord.Embed(description=f"{Emojis.ERROR} {desc}", color=Config.COLOR_ERROR)

    @commands.hybrid_command(name="setxp", description="Set a user's XP to a specific amount")
    @app_commands.describe(user="Target user", amount="XP amount to set")
    @commands.has_permissions(manage_guild=True)
    async def setxp(self, ctx: commands.Context, user: discord.Member, amount: int):
        if amount < 0:
            return await ctx.reply(embed=self._error("XP amount cannot be negative."), ephemeral=True)

        guild_id = str(user.guild.id)
        user_id = str(user.id)
        await self.db.set_xp(user_id, guild_id, amount)
        new_level = level_from_xp(amount)
        await self.db.update_level(user_id, guild_id, new_level)
        await ctx.reply(embed=self._success(f"Set {user.mention}'s XP to **{format_number(amount)}** (Level {new_level})"), ephemeral=True)

    @commands.hybrid_command(name="addxp", description="Add XP to a user")
    @app_commands.describe(user="Target user", amount="XP to add")
    @commands.has_permissions(manage_guild=True)
    async def addxp(self, ctx: commands.Context, user: discord.Member, amount: int):
        if amount <= 0:
            return await ctx.reply(embed=self._error("Amount must be positive."), ephemeral=True)

        guild_id = str(user.guild.id)
        user_id = str(user.id)
        user_data = await self.db.add_xp(user_id, guild_id, amount)
        new_xp = user_data["xp"]
        new_level = level_from_xp(new_xp)
        old_level = user_data.get("level", 0)
        if new_level != old_level:
            await self.db.update_level(user_id, guild_id, new_level)
        await ctx.reply(embed=self._success(f"Added **{format_number(amount)}** XP to {user.mention}\nNew total: **{format_number(new_xp)}** XP (Level {new_level})"), ephemeral=True)

    @commands.hybrid_command(name="removexp", description="Remove XP from a user")
    @app_commands.describe(user="Target user", amount="XP to remove")
    @commands.has_permissions(manage_guild=True)
    async def removexp(self, ctx: commands.Context, user: discord.Member, amount: int):
        if amount <= 0:
            return await ctx.reply(embed=self._error("Amount must be positive."), ephemeral=True)

        guild_id = str(user.guild.id)
        user_id = str(user.id)
        user_data = await self.db.add_xp(user_id, guild_id, -amount)
        new_xp = max(user_data["xp"], 0)
        if user_data["xp"] < 0:
            await self.db.set_xp(user_id, guild_id, 0)
            new_xp = 0
        new_level = level_from_xp(new_xp)
        await self.db.update_level(user_id, guild_id, new_level)
        await ctx.reply(embed=self._success(f"Removed **{format_number(amount)}** XP from {user.mention}\nNew total: **{format_number(new_xp)}** XP (Level {new_level})"), ephemeral=True)

    @commands.hybrid_command(name="setlevel", description="Set a user's level")
    @app_commands.describe(user="Target user", level="Level to set")
    @commands.has_permissions(manage_guild=True)
    async def setlevel(self, ctx: commands.Context, user: discord.Member, level: int):
        if level < 0:
            return await ctx.reply(embed=self._error("Level cannot be negative."), ephemeral=True)
        await self.db.set_level(str(user.id), str(user.guild.id), level)
        await ctx.reply(embed=self._success(f"Set {user.mention}'s level to **{level}**"), ephemeral=True)

    @commands.hybrid_command(name="resetxp", description="Reset a user's XP and level")
    @app_commands.describe(user="Target user")
    @commands.has_permissions(manage_guild=True)
    async def resetxp(self, ctx: commands.Context, user: discord.Member):
        await self.db.reset_user(str(user.id), str(user.guild.id))
        await ctx.reply(embed=self._success(f"Reset all XP data for {user.mention}"), ephemeral=True)

    @commands.hybrid_command(name="resetall", description="Reset ALL XP data for the entire server")
    @commands.has_permissions(manage_guild=True)
    async def resetall(self, ctx: commands.Context):
        view = ResetConfirmView(ctx, self.db, str(ctx.guild.id))
        embed = discord.Embed(
            title=f"{Emojis.WARNING} Confirm Reset",
            description="**Are you sure you want to reset ALL XP data for this server?**\n\nThis action is **irreversible** and will delete all user XP, levels, and progress.",
            color=Config.COLOR_WARNING,
        )
        await ctx.reply(embed=embed, view=view, ephemeral=True)


class ResetConfirmView(discord.ui.View):

    def __init__(self, ctx: commands.Context, db: Database, guild_id: str) -> None:
        super().__init__(timeout=30)
        self.ctx = ctx
        self.db = db
        self.guild_id = guild_id
        self.author_id = ctx.author.id

    async def interaction_check(self, interaction: discord.Interaction) -> bool:
        if interaction.user.id != self.author_id:
            await interaction.response.send_message("This is not for you.", ephemeral=True)
            return False
        return True

    @discord.ui.button(label="Confirm Reset", style=discord.ButtonStyle.danger, emoji="\U0001f5d1\ufe0f")
    async def confirm(self, interaction: discord.Interaction, button: discord.ui.Button):
        count = await self.db.reset_guild(self.guild_id)
        embed = discord.Embed(description=f"{Emojis.SUCCESS} Reset complete. **{format_number(count)}** records deleted.", color=Config.COLOR_SUCCESS)
        await interaction.response.edit_message(embed=embed, view=None)

    @discord.ui.button(label="Cancel", style=discord.ButtonStyle.secondary)
    async def cancel(self, interaction: discord.Interaction, button: discord.ui.Button):
        embed = discord.Embed(description=f"{Emojis.INFO} Reset cancelled.", color=Config.COLOR_INFO)
        await interaction.response.edit_message(embed=embed, view=None)


async def setup(bot: commands.Bot) -> None:
    await bot.add_cog(AdminCog(bot))
