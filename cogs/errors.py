
from __future__ import annotations
import traceback as tb

import discord
from discord import app_commands
from discord.ext import commands

from config import Config
from utils.emojis import Emojis
from utils.logger import get_logger

log = get_logger("cogs.errors")


class ErrorHandler(commands.Cog, name="Error Handler"):

    def __init__(self, bot: commands.Bot) -> None:
        self.bot = bot
        self.bot.tree.on_error = self.on_app_command_error

    @commands.Cog.listener()
    async def on_command_error(self, ctx: commands.Context, error: commands.CommandError):
        if isinstance(error, commands.CommandNotFound):
            return

        embed = self._build_error_embed(error)
        if embed:
            try:
                await ctx.reply(embed=embed, delete_after=15)
            except discord.HTTPException:
                pass

        if not isinstance(error, (commands.CommandNotFound, commands.CheckFailure, commands.MissingPermissions, commands.BotMissingPermissions, commands.BadArgument, commands.MissingRequiredArgument, commands.CommandOnCooldown)):
            log.error(f"Unhandled error in {ctx.command}: {error}", exc_info=error)

    async def on_app_command_error(self, interaction: discord.Interaction, error: app_commands.AppCommandError):
        original = getattr(error, "original", error)
        embed = self._build_app_error_embed(error)

        if embed:
            try:
                if interaction.response.is_done():
                    await interaction.followup.send(embed=embed, ephemeral=True)
                else:
                    await interaction.response.send_message(embed=embed, ephemeral=True)
            except discord.HTTPException:
                pass

        if not isinstance(error, (app_commands.CheckFailure, app_commands.MissingPermissions, app_commands.BotMissingPermissions, app_commands.CommandOnCooldown)):
            cmd_name = interaction.command.name if interaction.command else "Unknown"
            log.error(f"Unhandled slash error in /{cmd_name}: {original}", exc_info=original)

    def _build_error_embed(self, error):
        if isinstance(error, commands.MissingPermissions):
            perms = ", ".join(f"`{p}`" for p in error.missing_permissions)
            return discord.Embed(description=f"{Emojis.LOCK} You need: {perms}", color=Config.COLOR_ERROR)
        if isinstance(error, commands.BotMissingPermissions):
            perms = ", ".join(f"`{p}`" for p in error.missing_permissions)
            return discord.Embed(description=f"{Emojis.ERROR} I need: {perms}", color=Config.COLOR_ERROR)
        if isinstance(error, commands.MissingRequiredArgument):
            return discord.Embed(description=f"{Emojis.WARNING} Missing argument: `{error.param.name}`", color=Config.COLOR_WARNING)
        if isinstance(error, commands.BadArgument):
            return discord.Embed(description=f"{Emojis.WARNING} Invalid argument: {error}", color=Config.COLOR_WARNING)
        if isinstance(error, commands.CommandOnCooldown):
            return discord.Embed(description=f"{Emojis.COOLDOWN} Cooldown. Try again in **{error.retry_after:.1f}s**", color=Config.COLOR_WARNING)
        if isinstance(error, commands.CheckFailure):
            return discord.Embed(description=f"{Emojis.LOCK} You don't have permission to use this command.", color=Config.COLOR_ERROR)
        if isinstance(error, commands.CommandNotFound):
            return None
        return discord.Embed(description=f"{Emojis.ERROR} An unexpected error occurred. This has been logged.", color=Config.COLOR_ERROR)

    def _build_app_error_embed(self, error):
        if isinstance(error, app_commands.CheckFailure):
            return discord.Embed(description=f"{Emojis.LOCK} You don't have permission to use this command.", color=Config.COLOR_ERROR)
        if isinstance(error, app_commands.MissingPermissions):
            perms = ", ".join(f"`{p}`" for p in error.missing_permissions)
            return discord.Embed(description=f"{Emojis.LOCK} You need: {perms}", color=Config.COLOR_ERROR)
        if isinstance(error, app_commands.BotMissingPermissions):
            perms = ", ".join(f"`{p}`" for p in error.missing_permissions)
            return discord.Embed(description=f"{Emojis.ERROR} I need: {perms}", color=Config.COLOR_ERROR)
        if isinstance(error, app_commands.CommandOnCooldown):
            return discord.Embed(description=f"{Emojis.COOLDOWN} Cooldown. Try again in **{error.retry_after:.1f}s**", color=Config.COLOR_WARNING)
        return discord.Embed(description=f"{Emojis.ERROR} An unexpected error occurred. This has been logged.", color=Config.COLOR_ERROR)


async def setup(bot: commands.Bot) -> None:
    await bot.add_cog(ErrorHandler(bot))
