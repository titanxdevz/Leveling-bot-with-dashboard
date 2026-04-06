"""
Canvas generation module using Pillow.
Creates Rank Cards, Leaderboard Cards, and Level-Up Cards.
"""

from __future__ import annotations

import io
import math
import os
from typing import Optional

import aiohttp
from PIL import Image, ImageDraw, ImageFont, ImageFilter

from config import Config
from utils.logger import get_logger

log = get_logger("canvas")

# ── Font Loading ─────────────────────────────────────────────

FONT_DIR = Config.FONT_DIR

_font_cache: dict[tuple[str, int], ImageFont.FreeTypeFont] = {}


def _load_font(name: str, size: int) -> ImageFont.FreeTypeFont:
    """Load a font from the assets/fonts directory with caching."""
    key = (name, size)
    if key in _font_cache:
        return _font_cache[key]

    path = os.path.join(FONT_DIR, name)
    try:
        font = ImageFont.truetype(path, size)
    except (OSError, IOError):
        log.warning(f"Font '{name}' not found at {path}, using default")
        font = ImageFont.load_default()
    _font_cache[key] = font
    return font


# Convenience font getters
def font_bold(size: int) -> ImageFont.FreeTypeFont:
    return _load_font("Orbitron-Bold.ttf", size)


def font_regular(size: int) -> ImageFont.FreeTypeFont:
    return _load_font("Orbitron-Regular.ttf", size)


def font_medium(size: int) -> ImageFont.FreeTypeFont:
    return _load_font("Orbitron-Medium.ttf", size)


# ── Color Constants ──────────────────────────────────────────

BG_COLOR = (15, 15, 19)        # #0f0f13
BG_CARD = (22, 22, 30)         # slightly lighter for cards
ACCENT = (79, 124, 255)        # #4f7cff
ACCENT_DIM = (50, 78, 160)
WHITE = (255, 255, 255)
WHITE_DIM = (180, 180, 190)
GRAY = (100, 100, 115)
DARK_GRAY = (40, 40, 50)

GOLD = (255, 215, 0)
SILVER = (192, 192, 192)
BRONZE = (205, 127, 50)

TIER_COLORS = {
    1: GOLD,
    2: SILVER,
    3: BRONZE,
}

PREMIUM_GLOW = {
    "bronze": (205, 127, 50),
    "silver": (192, 192, 192),
    "gold": (255, 215, 0),
}


# ── Utility Drawing Functions ────────────────────────────────

def _hex_to_rgb(hex_color: str) -> tuple[int, int, int]:
    """Convert hex color string to RGB tuple."""
    hex_color = hex_color.lstrip("#")
    return tuple(int(hex_color[i : i + 2], 16) for i in (0, 2, 4))


def _circle_mask(size: int) -> Image.Image:
    """Create a circular mask."""
    mask = Image.new("L", (size, size), 0)
    draw = ImageDraw.Draw(mask)
    draw.ellipse((0, 0, size - 1, size - 1), fill=255)
    return mask


def _make_circular(img: Image.Image, size: int) -> Image.Image:
    """Make an image circular."""
    img = img.resize((size, size), Image.LANCZOS).convert("RGBA")
    mask = _circle_mask(size)
    output = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    output.paste(img, (0, 0), mask)
    return output


def _draw_rounded_rect(
    draw: ImageDraw.Draw,
    xy: tuple[int, int, int, int],
    radius: int,
    fill: Optional[tuple] = None,
    outline: Optional[tuple] = None,
    width: int = 1,
) -> None:
    """Draw a rounded rectangle."""
    draw.rounded_rectangle(xy, radius=radius, fill=fill, outline=outline, width=width)


def _draw_progress_bar(
    draw: ImageDraw.Draw,
    x: int,
    y: int,
    width: int,
    height: int,
    progress: float,
    bg_color: tuple = DARK_GRAY,
    fill_color: tuple = ACCENT,
    glow: bool = True,
) -> None:
    """Draw a glowing progress bar."""
    radius = height // 2

    # Background track
    _draw_rounded_rect(draw, (x, y, x + width, y + height), radius, fill=bg_color)

    # Filled portion
    fill_width = max(int(width * min(progress, 1.0)), height)
    if progress > 0:
        _draw_rounded_rect(
            draw, (x, y, x + fill_width, y + height), radius, fill=fill_color
        )

        # Glow highlight on top edge
        if glow:
            glow_color = (*fill_color[:3], 80)
            glow_img = Image.new("RGBA", (fill_width, height // 3), glow_color)
            # We draw it inline via alpha blending later if needed


def _add_glow(
    img: Image.Image,
    center: tuple[int, int],
    radius: int,
    color: tuple[int, int, int],
    intensity: int = 40,
) -> Image.Image:
    """Add a soft glow effect around a point."""
    glow = Image.new("RGBA", img.size, (0, 0, 0, 0))
    glow_draw = ImageDraw.Draw(glow)
    for i in range(radius, 0, -2):
        alpha = int(intensity * (i / radius))
        glow_draw.ellipse(
            (center[0] - i, center[1] - i, center[0] + i, center[1] + i),
            fill=(*color, alpha),
        )
    return Image.alpha_composite(img.convert("RGBA"), glow)


def _draw_text_with_bg(draw: ImageDraw.Draw, xy: tuple[int, int], text: str, font: ImageFont.FreeTypeFont, fill: tuple[int, int, int], bg_alpha: int = 120):
    """Draw text with a subtle, dimmed background for better readability."""
    bbox = draw.textbbox(xy, text, font=font)
    padding = 4
    # Create the text backdrop (slightly larger than text)
    rect_coords = (bbox[0] - padding, bbox[1] - (padding / 2), bbox[2] + padding, bbox[3] + (padding / 2))
    
    # We draw onto a dedicated layer to handle alpha correctly
    # But since we are already on an RGBA canvas, we can just fill a dark semi-transparent rect
    draw.rectangle(rect_coords, fill=(0, 0, 0, bg_alpha), radius=4) if hasattr(draw, "rounded_rectangle") else draw.rectangle(rect_coords, fill=(0, 0, 0, bg_alpha))
    draw.text(xy, text, font=font, fill=fill)


async def _fetch_avatar(url: str, size: int = 128) -> Image.Image:
    """Download and return a user avatar as a PIL Image."""
    try:
        async with aiohttp.ClientSession() as session:
            async with session.get(str(url)) as resp:
                if resp.status == 200:
                    data = await resp.read()
                    img = Image.open(io.BytesIO(data)).convert("RGBA")
                    return img.resize((size, size), Image.LANCZOS)
    except Exception as e:
        log.warning(f"Failed to fetch avatar: {e}")

    # Fallback: gray circle
    img = Image.new("RGBA", (size, size), (60, 60, 70, 255))
    draw = ImageDraw.Draw(img)
    draw.ellipse((0, 0, size - 1, size - 1), fill=(80, 80, 90, 255))
    return img


async def _fetch_image(url: str, size: tuple[int, int]) -> Optional[Image.Image]:
    """Download and return an image from a URL, resized to cover the target size."""
    try:
        async with aiohttp.ClientSession() as session:
            async with session.get(str(url)) as resp:
                if resp.status == 200:
                    data = await resp.read()
                    img = Image.open(io.BytesIO(data)).convert("RGBA")
                    # Aspect ratio cover resize
                    w, h = img.size
                    target_w, target_h = size
                    aspect = w / h
                    target_aspect = target_w / target_h

                    if aspect > target_aspect:
                        # Image is wider than target
                        new_h = target_h
                        new_w = int(target_h * aspect)
                        img = img.resize((new_w, new_h), Image.LANCZOS)
                        left = (new_w - target_w) // 2
                        img = img.crop((left, 0, left + target_w, target_h))
                    else:
                        # Image is taller than target
                        new_w = target_w
                        new_h = int(target_w / aspect)
                        img = img.resize((new_w, new_h), Image.LANCZOS)
                        top = (new_h - target_h) // 2
                        img = img.crop((0, top, target_w, top + target_h))
                    
                    return img
    except Exception as e:
        log.warning(f"Failed to fetch image from {url}: {e}")
    return None


# ── Rank Card ────────────────────────────────────────────────

async def generate_rank_card(
    username: str,
    discriminator: str,
    avatar_url: str,
    level: int,
    rank: int,
    current_xp: int,
    needed_xp: int,
    total_xp: int,
    premium_tier: Optional[str] = None,
    card_layout: Optional[list[dict]] = None,
    card_background: Optional[str] = None,
) -> io.BytesIO:
    W, H = 934, 282
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))

    custom_bg = None
    if card_background:
        custom_bg = await _fetch_image(card_background, (W, H))

    if custom_bg:
        img = Image.alpha_composite(img, custom_bg)
    else:
        bg = Image.new("RGBA", (W, H), BG_COLOR + (255,))
        draw_bg = ImageDraw.Draw(bg)

        for y_pos in range(H):
            alpha = int(15 * (y_pos / H))
            draw_bg.line(
                [(0, y_pos), (W, y_pos)],
                fill=(ACCENT[0], ACCENT[1], ACCENT[2], alpha),
            )
        img = Image.alpha_composite(img, bg)

    border_color = PREMIUM_GLOW.get(premium_tier, ACCENT)
    card_border = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    draw_border = ImageDraw.Draw(card_border)
    _draw_rounded_rect(
        draw_border, (0, 0, W - 1, H - 1), 20, outline=border_color + (150,), width=2
    )
    img = Image.alpha_composite(img, card_border)

    draw = ImageDraw.Draw(img)

    if card_layout:
        for el in card_layout:
            x, y = int(el.get("x", 0)), int(el.get("y", 0))
            if el.get("type") == "image" and el.get("id") == "avatar":
                size = int(el.get("width", 80))
                avatar_img = await _fetch_avatar(avatar_url, size)
                avatar_circular = _make_circular(avatar_img, size)
                img.paste(avatar_circular, (x, y), avatar_circular)
            elif el.get("type") == "text":
                raw_text = el.get("text", "")
                rendered_text = raw_text.replace("{username}", username).replace("{level}", str(level)).replace("{rank}", str(rank)).replace("{xp}", str(current_xp)).replace("{needed_xp}", str(needed_xp)).replace("{total_xp}", str(total_xp)).replace("{discriminator}", discriminator).replace("{guild}", "Your Server") # placeholder for guild name in card
                color = _hex_to_rgb(el.get("color", "#ffffff"))
                f_size = int(el.get("fontSize", 16))
                fnt = font_bold(f_size) if f_size > 20 else font_medium(f_size)
                
                # Draw text with safety backdrop for high readability
                _draw_text_with_bg(draw, (x, y), rendered_text, fnt, color)

        buffer = io.BytesIO()
        img.save(buffer, "PNG", quality=95)
        buffer.seek(0)
        return buffer

    avatar_center = (70 + 55, H // 2)
    img = _add_glow(img, avatar_center, 80, border_color, intensity=30)
    
    avatar_size = 110
    avatar_img = await _fetch_avatar(avatar_url, avatar_size)
    avatar_circular = _make_circular(avatar_img, avatar_size)

    avatar_x = 70
    avatar_y = (H - avatar_size) // 2
    img.paste(avatar_circular, (avatar_x, avatar_y), avatar_circular)

    ring_draw = ImageDraw.Draw(img)
    ring_x, ring_y = avatar_x - 4, avatar_y - 4
    ring_size = avatar_size + 8
    ring_draw.ellipse(
        (ring_x, ring_y, ring_x + ring_size, ring_y + ring_size),
        outline=border_color + (200,),
        width=3,
    )

    name_font = font_bold(24)
    draw.text((200, 55), username, font=name_font, fill=WHITE)

    tag_font = font_regular(14)
    name_bbox = draw.textbbox((200, 55), username, font=name_font)
    draw.text(
        (name_bbox[2] + 8, 65),
        f"#{discriminator}" if discriminator != "0" else "",
        font=tag_font,
        fill=GRAY,
    )

    if premium_tier:
        badge_font = font_medium(11)
        badge_text = f" {premium_tier.upper()} "
        badge_color = PREMIUM_GLOW.get(premium_tier, ACCENT)
        bx = name_bbox[2] + 60
        by = 58
        badge_bbox = draw.textbbox((bx, by), badge_text, font=badge_font)
        _draw_rounded_rect(
            draw,
            (bx - 4, by - 2, badge_bbox[2] + 4, badge_bbox[3] + 2),
            6,
            fill=badge_color + (40,),
            outline=badge_color + (120,),
            width=1,
        )
        draw.text((bx, by), badge_text, font=badge_font, fill=badge_color)

    rank_label_font = font_regular(12)
    rank_value_font = font_bold(28)
    level_label_font = font_regular(12)
    level_value_font = font_bold(28)

    draw.text((W - 280, 45), "RANK", font=rank_label_font, fill=GRAY)
    draw.text((W - 280, 62), f"#{rank}", font=rank_value_font, fill=WHITE)

    draw.text((W - 140, 45), "LEVEL", font=level_label_font, fill=GRAY)
    draw.text((W - 140, 62), str(level), font=level_value_font, fill=ACCENT)

    xp_font = font_regular(13)
    xp_text = f"{current_xp:,} / {needed_xp:,} XP"
    xp_bbox = draw.textbbox((0, 0), xp_text, font=xp_font)
    draw.text((W - 60 - xp_bbox[2], 150), xp_text, font=xp_font, fill=WHITE_DIM)

    bar_x, bar_y = 200, 175
    bar_width = W - 200 - 60
    bar_height = 22
    progress = current_xp / needed_xp if needed_xp > 0 else 0
    _draw_progress_bar(draw, bar_x, bar_y, bar_width, bar_height, progress, glow=True)

    pct_font = font_medium(11)
    pct_text = f"{int(progress * 100)}%"
    draw.text((bar_x + 8, bar_y + 3), pct_text, font=pct_font, fill=WHITE)

    footer_font = font_regular(11)
    draw.text(
        (200, 210),
        f"Total XP: {total_xp:,}",
        font=footer_font,
        fill=GRAY,
    )

    tier_name = _get_tier_name(rank)
    draw.text(
        (200, 228),
        tier_name,
        font=font_medium(11),
        fill=border_color + (180,),
    )

    buffer = io.BytesIO()
    img.save(buffer, "PNG", quality=95)
    buffer.seek(0)
    return buffer


def _get_tier_name(rank: int) -> str:
    if rank == 1:
        return "CHAMPION"
    elif rank == 2:
        return "CHALLENGER"
    elif rank == 3:
        return "ELITE"
    elif rank <= 10:
        return "VETERAN"
    elif rank <= 25:
        return "EXPERT"
    elif rank <= 50:
        return "ADEPT"
    else:
        return "MEMBER"


# ── Leaderboard Card ────────────────────────────────────────

async def generate_leaderboard_card(
    guild_name: str,
    entries: list[dict],
) -> io.BytesIO:
    """
    Generate a leaderboard card image.

    entries: list of dicts with keys: username, avatar_url, xp, level, rank
    """
    ROW_HEIGHT = 64
    PADDING = 30
    HEADER_H = 80
    count = len(entries)
    W = 800
    H = HEADER_H + (ROW_HEIGHT * count) + PADDING * 2

    img = Image.new("RGBA", (W, H), BG_COLOR + (255,))
    draw = ImageDraw.Draw(img)

    # Header
    header_font = font_bold(22)
    draw.text(
        (PADDING, PADDING),
        f"  LEADERBOARD  -  {guild_name.upper()}",
        font=header_font,
        fill=ACCENT,
    )

    # Separator line
    draw.line(
        [(PADDING, HEADER_H - 5), (W - PADDING, HEADER_H - 5)],
        fill=ACCENT_DIM + (60,),
        width=1,
    )

    for i, entry in enumerate(entries):
        y = HEADER_H + (ROW_HEIGHT * i)
        rank = entry.get("rank", i + 1)

        # Alternating row background
        if i % 2 == 0:
            _draw_rounded_rect(
                draw,
                (PADDING - 10, y, W - PADDING + 10, y + ROW_HEIGHT - 4),
                8,
                fill=(25, 25, 35, 180),
            )

        # Top 3 accent highlight
        row_accent = TIER_COLORS.get(rank, None)
        if row_accent:
            _draw_rounded_rect(
                draw,
                (PADDING - 10, y, PADDING - 4, y + ROW_HEIGHT - 4),
                4,
                fill=row_accent + (200,),
            )

        # Rank number
        rank_font = font_bold(22) if rank <= 3 else font_regular(18)
        rank_color = TIER_COLORS.get(rank, GRAY)
        draw.text((PADDING + 10, y + 18), f"#{rank}", font=rank_font, fill=rank_color)

        # Avatar (small)
        try:
            av = await _fetch_avatar(entry["avatar_url"], 40)
            av_circle = _make_circular(av, 40)
            img.paste(av_circle, (PADDING + 80, y + 10), av_circle)
        except Exception:
            pass

        # Username
        name_font = font_medium(16)
        draw.text(
            (PADDING + 135, y + 12),
            entry.get("username", "Unknown"),
            font=name_font,
            fill=WHITE,
        )

        # Level
        lvl_font = font_regular(12)
        draw.text(
            (PADDING + 135, y + 35),
            f"Level {entry.get('level', 0)}",
            font=lvl_font,
            fill=GRAY,
        )

        # XP (right aligned)
        xp_font = font_bold(16)
        xp_text = f"{entry.get('xp', 0):,} XP"
        xp_bbox = draw.textbbox((0, 0), xp_text, font=xp_font)
        draw.text(
            (W - PADDING - xp_bbox[2] - 10, y + 18),
            xp_text,
            font=xp_font,
            fill=WHITE_DIM,
        )

    # Border
    border_draw = ImageDraw.Draw(img)
    _draw_rounded_rect(
        border_draw, (0, 0, W - 1, H - 1), 16, outline=ACCENT_DIM + (80,), width=2
    )

    buffer = io.BytesIO()
    img.save(buffer, "PNG", quality=95)
    buffer.seek(0)
    return buffer


# ── Level-Up Card ────────────────────────────────────────────

async def generate_levelup_card(
    username: str,
    avatar_url: str,
    new_level: int,
    premium_tier: Optional[str] = None,
) -> io.BytesIO:
    """Generate a compact level-up notification card."""
    W, H = 500, 120
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))

    # Background
    bg = Image.new("RGBA", (W, H), BG_COLOR + (255,))
    draw_bg = ImageDraw.Draw(bg)

    # Subtle side gradient
    for x_pos in range(W):
        alpha = int(20 * (1 - x_pos / W))
        draw_bg.line(
            [(x_pos, 0), (x_pos, H)],
            fill=(ACCENT[0], ACCENT[1], ACCENT[2], alpha),
        )
    img = Image.alpha_composite(img, bg)

    # Glow border
    glow_color = PREMIUM_GLOW.get(premium_tier, ACCENT)
    border_layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    border_draw = ImageDraw.Draw(border_layer)
    _draw_rounded_rect(
        border_draw,
        (0, 0, W - 1, H - 1),
        14,
        outline=glow_color + (160,),
        width=2,
    )
    img = Image.alpha_composite(img, border_layer)

    draw = ImageDraw.Draw(img)

    # Avatar
    avatar_size = 70
    avatar_img = await _fetch_avatar(avatar_url, avatar_size)
    avatar_circular = _make_circular(avatar_img, avatar_size)
    av_x, av_y = 25, (H - avatar_size) // 2
    img.paste(avatar_circular, (av_x, av_y), avatar_circular)

    # Ring
    ring_draw = ImageDraw.Draw(img)
    ring_draw.ellipse(
        (av_x - 3, av_y - 3, av_x + avatar_size + 3, av_y + avatar_size + 3),
        outline=glow_color + (180,),
        width=2,
    )

    # LEVEL UP text
    lu_font = font_bold(14)
    draw = ImageDraw.Draw(img)
    draw.text((120, 20), "LEVEL UP", font=lu_font, fill=ACCENT)

    # Username
    name_font = font_medium(16)
    draw.text((120, 42), username, font=name_font, fill=WHITE)

    # Level number
    level_font = font_bold(38)
    level_text = str(new_level)
    level_bbox = draw.textbbox((0, 0), level_text, font=level_font)
    lx = W - 60 - level_bbox[2]
    ly = (H - level_bbox[3]) // 2
    draw.text((lx, ly), level_text, font=level_font, fill=glow_color)

    # Level label above number
    label_font = font_regular(10)
    draw.text((lx, ly - 16), "LEVEL", font=label_font, fill=GRAY)

    # Arrow
    arrow_font = font_bold(20)
    draw.text((lx - 40, ly + 8), ">>", font=arrow_font, fill=ACCENT_DIM)

    buffer = io.BytesIO()
    img.save(buffer, "PNG", quality=95)
    buffer.seek(0)
    return buffer
