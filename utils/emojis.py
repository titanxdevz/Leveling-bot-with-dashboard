"""
Emoji constants used throughout the bot's embeds and messages.
Centralized here for easy modification.
"""

from emoji import emojize


class Emojis:
    """All emoji constants used by the bot."""

    # Status
    SUCCESS = emojize(":check_mark_button:")
    ERROR = emojize(":cross_mark:")
    WARNING = emojize(":warning:")
    INFO = emojize(":information:")
    LOADING = emojize(":hourglass_flowing_sand:")

    # XP & Leveling
    LEVEL_UP = emojize(":party_popper:")
    XP = emojize(":sparkles:")
    STAR = emojize(":glowing_star:")
    TROPHY = emojize(":trophy:")
    MEDAL = emojize(":sports_medal:")
    CROWN = emojize(":crown:")
    FIRE = emojize(":fire:")
    ROCKET = emojize(":rocket:")
    CHART = emojize(":chart_increasing:")

    # Rank tiers
    GOLD = emojize(":1st_place_medal:")
    SILVER = emojize(":2nd_place_medal:")
    BRONZE = emojize(":3rd_place_medal:")

    # UI
    ARROW_RIGHT = emojize(":right_arrow:")
    ARROW_LEFT = emojize(":left_arrow:")
    GEAR = emojize(":gear:")
    LOCK = emojize(":locked:")
    UNLOCK = emojize(":unlocked:")
    LINK = emojize(":link:")
    SHIELD = emojize(":shield:")

    # Premium
    DIAMOND = emojize(":gem_stone:")
    PREMIUM = emojize(":crown:")
    SPARKLE = emojize(":sparkle:")

    # Misc
    USER = emojize(":bust_in_silhouette:")
    USERS = emojize(":busts_in_silhouette:")
    CHANNEL = emojize(":speech_balloon:")
    ROLE = emojize(":label:")
    SERVER = emojize(":globe_with_meridians:")
    CLOCK = emojize(":alarm_clock:")
    TRASH = emojize(":wastebasket:")
    PENCIL = emojize(":pencil:")
    BOOK = emojize(":open_book:")
    BOLT = emojize(":high_voltage:")
    COOLDOWN = emojize(":snowflake:")
