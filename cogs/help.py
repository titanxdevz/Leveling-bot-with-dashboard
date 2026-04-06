"""Interactive Help Menu Cog"""

from __future__ import annotations

import io
import discord
from discord.ext import commands
from PIL import Image, ImageDraw, ImageFont

from config import Config
from utils.logger import get_logger

log = get_logger("cogs.help")

CATEGORIES: dict[str, dict] = {
    "xp": {
        "label": "XP & Leveling",
        "description": "Rank cards, leaderboard, XP info",
        "commands": [
            ("/rank [user]", "View your or another user's rank card"),
            ("/leaderboard",  "View the server XP leaderboard"),
            ("/xpinfo",       "View XP system configuration"),
        ],
    },
    "admin": {
        "label": "Admin XP Control",
        "description": "Manage user XP and levels",
        "commands": [
            ("/setxp @user amount",    "Set a user's XP to a specific value"),
            ("/addxp @user amount",    "Add XP to a user"),
            ("/removexp @user amount", "Remove XP from a user"),
            ("/setlevel @user level",  "Set a user's level directly"),
            ("/resetxp @user",         "Reset a user's XP and level"),
            ("/resetall",              "Reset ALL XP data for the server"),
        ],
    },
    "levelup": {
        "label": "Level-Up Settings",
        "description": "Configure level-up notifications",
        "commands": [
            ("/levelup channel #channel",     "Set level-up notification channel"),
            ("/levelup message <text>",       "Custom message with {user}, {level}, {server}"),
            ("/levelup toggle",               "Toggle level-up notifications on/off"),
            ("/levelup dm",                   "Toggle DM notifications"),
            ("/levelup autodelete <seconds>", "Auto-delete timer (0 to disable)"),
        ],
    },
    "xpsettings": {
        "label": "XP Settings",
        "description": "Configure XP rates, cooldowns, boosters",
        "commands": [
            ("/xp rate min max",             "Set XP gain range per message"),
            ("/xp cooldown seconds",         "Set XP cooldown"),
            ("/xp ignorechannel #channel",   "Toggle a channel from earning XP"),
            ("/xp ignorerole @role",         "Toggle a role from earning XP"),
            ("/xp booster @role multiplier", "Set XP multiplier for a role"),
            ("/xp enable",                   "Enable the XP system"),
            ("/xp disable",                  "Disable the XP system"),
        ],
    },
    "levelroles": {
        "label": "Level Roles",
        "description": "Manage level role rewards",
        "commands": [
            ("/levelrole add level @role", "Assign a role reward at a level"),
            ("/levelrole remove level",    "Remove a level role reward"),
            ("/levelrole list",            "List all configured level roles"),
            ("/levelrole stack on/off",    "Toggle whether roles stack or replace"),
        ],
    },
    "premium": {
        "label": "Premium",
        "description": "Premium subscription system",
        "commands": [
            ("/premium status",     "Check this server's premium status"),
            ("/premium tiers",      "View all available premium tiers"),
            ("/premium activate",   "Activate premium (Owner only)"),
            ("/premium deactivate", "Remove premium (Owner only)"),
        ],
    },
    "config": {
        "label": "Configuration",
        "description": "View server configuration",
        "commands": [
            ("/config", "View the full server configuration"),
            ("/help",   "Show this help menu"),
        ],
    },
}

_BG     = (11, 13, 20)
_ACCENT = (88, 101, 242)
_FG     = (238, 240, 247)
_SUB    = (122, 128, 153)
_DIM    = (40, 45, 65)


def _render_banner() -> bytes:
    W, H = 860, 160
    base = Image.new("RGB", (W, H), _BG)
    draw = ImageDraw.Draw(base)

    for x in range(0, W, 40):
        draw.line([(x, 0), (x, H)], fill=(18, 21, 32), width=1)
    for y in range(0, H, 40):
        draw.line([(0, y), (W, y)], fill=(18, 21, 32), width=1)

    draw.rectangle([(0, 0), (5, H)], fill=_ACCENT)

    overlay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    od = ImageDraw.Draw(overlay)
    for radius, alpha in [(160, 18), (110, 10), (60, 5)]:
        cx, cy = W - 80, H // 2
        od.ellipse([cx - radius, cy - radius, cx + radius, cy + radius],
                   outline=(*_ACCENT, alpha), width=1)
    base = Image.alpha_composite(base.convert("RGBA"), overlay).convert("RGB")
    draw = ImageDraw.Draw(base)

    try:
        f_title = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 36)
        f_body  = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 13)
        f_tag   = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 10)
    except OSError:
        f_title = f_body = f_tag = ImageFont.load_default()

    draw.text((28, 26),     "XP BOT",                              font=f_title, fill=_FG)
    draw.text((28, 74),     "Leveling System  —  Help & Commands", font=f_body,  fill=_SUB)
    draw.text((28, H - 22), "v2.0  |  discord.py  |  MongoDB",    font=f_tag,   fill=_DIM)

    buf = io.BytesIO()
    base.save(buf, "PNG")
    return buf.getvalue()


def _home_text() -> str:
    lines = [
        "## Help Menu",
        "-# Full-featured XP leveling system with rank cards, configurable settings, and premium tiers.",
        "",
        "Select a category below to explore its commands.",
        "",
    ]
    for cat in CATEGORIES.values():
        n = len(cat["commands"])
        lines.append(f"**{cat['label']}**  —  {cat['description']}  `{n} cmd{'s' if n != 1 else ''}`")
    lines += ["", "-# All commands are slash commands. Use `/help` to return here at any time."]
    return "\n".join(lines)


def _category_text(key: str) -> str:
    cat = CATEGORIES[key]
    lines = [f"### {cat['label']}", f"-# {cat['description']}", ""]
    for cmd, desc in cat["commands"]:
        lines.append(f"`{cmd}`")
        lines.append(f"> {desc}")
        lines.append("")
    return "\n".join(lines).strip()


class HelpView(discord.ui.LayoutView):
    message: discord.Message | None = None
    _banner_bytes: bytes

    _body = discord.ui.TextDisplay["HelpView"](_home_text())
    _sep  = discord.ui.Separator["HelpView"](visible=True, spacing=discord.SeparatorSpacing.small)


    _container = discord.ui.Container["HelpView"](
        _body,
        _sep,
        _row,
    )

    def __init__(self, banner_bytes: bytes) -> None:
        super().__init__(timeout=180)
        self._banner_bytes = banner_bytes

    def make_file(self) -> discord.File:
        return discord.File(io.BytesIO(self._banner_bytes), filename="help_banner.png")

    async def interaction_check(self, interaction: discord.Interaction) -> bool:
        return True

    async def on_timeout(self) -> None:
        for item in self.walk_children():
            if isinstance(item, (discord.ui.Button, discord.ui.Select)):
                item.disabled = True
        if self.message:
            await self.message.edit(view=self)


class HelpCog(commands.Cog, name="Help"):

    def __init__(self, bot: commands.Bot) -> None:
        self.bot = bot
        self._banner_bytes: bytes | None = None

    def _get_banner(self) -> bytes:
        if self._banner_bytes is None:
            self._banner_bytes = _render_banner()
        return self._banner_bytes

    @commands.hybrid_command(name="help", description="Show the interactive help menu")
    async def help_cmd(self, ctx: commands.Context) -> None:
        banner_bytes = self._get_banner()
        view = HelpView(banner_bytes)

        await ctx.reply(view=view, file=view.make_file())
        view.message = None
        log.info(f"Help sent — guild={getattr(ctx.guild, 'id', 'DM')} user={ctx.author.id}")


async def setup(bot: commands.Bot) -> None:
    await bot.add_cog(HelpCog(bot))