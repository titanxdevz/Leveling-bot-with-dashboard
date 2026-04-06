"""Helper functions"""

from __future__ import annotations
import math
from typing import Optional
import discord

_EARLY_LEVEL_XP = {
    1: 45,
    2: 100,
    3: 180,
}


def xp_for_level(level: int) -> int:
    if level <= 0:
        return 0
    if level in _EARLY_LEVEL_XP:
        return _EARLY_LEVEL_XP[level]
    return int(100 * (level ** 1.5))


def xp_to_next_level(current_level: int) -> int:
    return xp_for_level(current_level + 1)


def level_from_xp(xp: int) -> int:
    level = 0
    while xp_for_level(level + 1) <= xp:
        level += 1
    return level


def format_number(n: int) -> str:
    return f"{n:,}"


def progress_bar(current: int, total: int, length: int = 10) -> str:
    if total <= 0:
        filled = 0
    else:
        filled = int(length * current / total)
    filled = min(filled, length)
    empty = length - filled
    return f"{'█' * filled}{'░' * empty}"


def rank_tier_color(rank: int) -> int:
    return 0x2F3136  # Neutral dark background for all embeds as requested


def rank_tier_name(rank: int) -> str:
    if rank == 1:
        return "Champion"
    elif rank == 2:
        return "Challenger"
    elif rank == 3:
        return "Elite"
    elif rank <= 10:
        return "Veteran"
    elif rank <= 25:
        return "Expert"
    elif rank <= 50:
        return "Adept"
    else:
        return "Member"


async def safe_send(target: discord.abc.Messageable, content: Optional[str] = None, **kwargs) -> Optional[discord.Message]:
    try:
        return await target.send(content=content, **kwargs)
    except (discord.Forbidden, discord.HTTPException):
        return None
