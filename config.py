
import os
from dotenv import load_dotenv

load_dotenv()


class Config:

    # Discord
    BOT_TOKEN: str = os.getenv("BOT_TOKEN", "")
    BOT_PREFIX: str = os.getenv("BOT_PREFIX", "!")
    OWNER_IDS: list[int] = [
        int(i.strip())
        for i in os.getenv("OWNER_IDS", "1383706658315960330").split(",")
        if i.strip().isdigit()
    ]

    # MongoDB
    MONGO_URI: str = os.getenv("MONGO_URI", "mongodb://localhost:27017")
    DB_NAME: str = "xp_system"

    # Collections
    USERS_COL: str = "users"
    GUILD_CONFIG_COL: str = "guild_config"
    PREMIUM_COL: str = "premium"

    # Defaults for guild config
    DEFAULT_XP_MIN: int = 15
    DEFAULT_XP_MAX: int = 25
    DEFAULT_COOLDOWN: int = 60  # seconds
    DEFAULT_LEVELUP_MSG: str = "🎉 {user} reached **Level {level}** in **{server}**!"

    # Canvas
    CARD_BG_COLOR: str = "#0f0f13"
    CARD_ACCENT_COLOR: str = "#4f7cff"
    FONT_DIR: str = os.path.join(os.path.dirname(__file__), "assets", "fonts")

    # Premium tiers
    PREMIUM_TIERS: dict = {
        "bronze": {"xp_multiplier": 1.5, "custom_bg": False, "priority_support": False},
        "silver": {"xp_multiplier": 2.0, "custom_bg": True, "priority_support": False},
        "gold": {"xp_multiplier": 3.0, "custom_bg": True, "priority_support": True},
    }

    # Embed colors
    COLOR_PRIMARY: int = 0x4F7CFF
    COLOR_SUCCESS: int = 0x2ECC71
    COLOR_ERROR: int = 0xE74C3C
    COLOR_WARNING: int = 0xF39C12
    COLOR_PREMIUM: int = 0xFFD700
    COLOR_INFO: int = 0x3498DB
