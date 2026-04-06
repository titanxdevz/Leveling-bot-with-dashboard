"""Main entry point for the XP Leveling Bot"""

from __future__ import annotations

import os
import sys
import platform
from datetime import datetime

import discord
from discord.ext import commands

from config import Config
from database import Database
from utils.logger import get_logger

log = get_logger("main")

W  = "\x1b[0m"
B  = "\x1b[1m"
D  = "\x1b[2m"
C  = "\x1b[36m"
G  = "\x1b[32m"
R  = "\x1b[31m"
Y  = "\x1b[33m"
M  = "\x1b[35m"
W2 = "\x1b[37m"

BANNER = f"""{C}{B}
  ████████╗██╗████████╗ █████╗ ███╗   ██╗      ██╗  ██╗
  ╚══██╔══╝██║╚══██╔══╝██╔══██╗████╗  ██║      ╚██╗██╔╝
     ██║   ██║   ██║   ███████║██╔██╗ ██║       ╚███╔╝
     ██║   ██║   ██║   ██╔══██║██║╚██╗██║       ██╔██╗
     ██║   ██║   ██║   ██║  ██║██║ ╚████║      ██╔╝ ██╗
     ╚═╝   ╚═╝   ╚═╝   ╚═╝  ╚═╝╚═╝  ╚═══╝      ╚═╝  ╚═╝{W}
"""

LINE  = f"{D}{C}{'─' * 62}{W}"
THICK = f"{C}{'═' * 62}{W}"

def _ts() -> str:
    return f"{D}{datetime.now().strftime('%H:%M:%S')}{W}"

def _row(label: str, value: str, color: str = W2) -> None:
    pad = 18
    print(f"  {D}{C}│{W}  {D}{label.ljust(pad)}{W}  {color}{value}{W}")

def _section(title: str) -> None:
    print(f"\n  {C}{B}{'┌' + '─' * 3} {title.upper()} {'─' * (54 - len(title))}┐{W}")

def _section_end() -> None:
    print(f"  {C}{'└' + '─' * 60}┘{W}")

def _log(level: str, scope: str, msg: str) -> None:
    levels = {
        "OK":   G,
        "WAIT": Y,
        "FAIL": R,
        "INFO": C,
        "BOOT": M,
    }
    col = levels.get(level, W2)
    print(f"  {_ts()}  {col}{B}{level.center(4)}{W}  {D}{scope.ljust(16)}{W}  {msg}")


COGS = [
    "cogs.xp",
    "cogs.admin",
    "cogs.settings",
    "cogs.premium",
    "cogs.help",
    "cogs.api",
    "cogs.errors",
]


class XPBot(commands.Bot):

    def __init__(self) -> None:
        intents = discord.Intents.default()
        intents.message_content = True
        intents.members = True
        intents.guilds = True

        super().__init__(
            command_prefix=commands.when_mentioned_or(Config.BOT_PREFIX),
            intents=intents,
            help_command=None,
            activity=discord.Activity(
                type=discord.ActivityType.watching, name="your XP grow"
            ),
            status=discord.Status.online,
        )

    async def setup_hook(self) -> None:
        _log("BOOT", "core", "Initializing systems")

        db = Database.get_instance()
        try:
            await db.setup_indexes()
            _log("OK", "database", "MongoDB connected — indexes created")
        except Exception as e:
            _log("FAIL", "database", f"Connection failed — {e}")
            sys.exit(1)

        print()
        loaded = 0
        for cog in COGS:
            try:
                await self.load_extension(cog)
                _log("OK", "cogs", f"Loaded  {cog}")
                loaded += 1
            except Exception as e:
                _log("FAIL", "cogs", f"Skipped {cog} — {e}")

        print()
        _log("INFO", "cogs", f"{loaded}/{len(COGS)} cogs loaded")

        try:
            synced = await self.tree.sync()
            _log("OK", "commands", f"{len(synced)} slash commands synced")
        except Exception as e:
            _log("FAIL", "commands", f"Sync failed — {e}")

    async def on_ready(self) -> None:
        print(BANNER)
        print(THICK)

        _section("runtime")
        _row("Bot",        f"{self.user}  {D}({self.user.id}){W}",  C)
        _row("Guilds",     str(len(self.guilds)),                     G)
        _row("Prefix",     Config.BOT_PREFIX,                         Y)
        _row("discord.py", discord.__version__,                       W2)
        _row("Python",     sys.version.split()[0],                    W2)
        _row("Platform",   platform.system(),                         W2)
        _section_end()

        print()
        print(THICK)
        print(f"\n  {G}{B}System online.{W}  {D}All services operational.{W}\n")
        print(LINE)

    async def on_guild_join(self, guild: discord.Guild) -> None:
        db = Database.get_instance()
        await db.get_guild_config(str(guild.id))
        _log("OK", "guild", f"Joined  {guild.name}  {D}({guild.id}){W}")

    async def on_guild_remove(self, guild: discord.Guild) -> None:
        _log("INFO", "guild", f"Left    {guild.name}  {D}({guild.id}){W}")


def main() -> None:
    if not Config.BOT_TOKEN:
        print(f"\n  {R}{B}FATAL{W}  BOT_TOKEN not set. Create a .env file with your token.\n")
        sys.exit(1)

    os.makedirs(Config.FONT_DIR, exist_ok=True)
    os.makedirs("logs", exist_ok=True)

    bot = XPBot()

    try:
        bot.run(Config.BOT_TOKEN, log_handler=None)
    except discord.LoginFailure:
        print(f"\n  {R}{B}FATAL{W}  Invalid bot token. Check your .env file.\n")
        sys.exit(1)
    except KeyboardInterrupt:
        print(f"\n  {Y}SIGINT{W}  Shutdown requested — exiting cleanly.\n")
    except Exception as e:
        print(f"\n  {R}{B}FATAL{W}  Unexpected error: {e}\n")
        sys.exit(1)


if __name__ == "__main__":
    main()