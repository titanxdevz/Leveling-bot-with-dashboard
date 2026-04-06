"""
Custom logging system with colored console output and file rotation.
"""

import logging
import os
import sys
from datetime import datetime, timezone
from logging.handlers import RotatingFileHandler

# ── ANSI Colors ──────────────────────────────────────────────

class _Colors:
    RESET = "\033[0m"
    BOLD = "\033[1m"
    DIM = "\033[2m"

    # Foreground
    BLACK = "\033[30m"
    RED = "\033[31m"
    GREEN = "\033[32m"
    YELLOW = "\033[33m"
    BLUE = "\033[34m"
    MAGENTA = "\033[35m"
    CYAN = "\033[36m"
    WHITE = "\033[37m"

    # Bright
    BRIGHT_RED = "\033[91m"
    BRIGHT_GREEN = "\033[92m"
    BRIGHT_YELLOW = "\033[93m"
    BRIGHT_BLUE = "\033[94m"
    BRIGHT_MAGENTA = "\033[95m"
    BRIGHT_CYAN = "\033[96m"
    BRIGHT_WHITE = "\033[97m"

    # Background
    BG_RED = "\033[41m"
    BG_GREEN = "\033[42m"
    BG_YELLOW = "\033[43m"
    BG_BLUE = "\033[44m"


LEVEL_COLORS = {
    "DEBUG": _Colors.DIM + _Colors.CYAN,
    "INFO": _Colors.BRIGHT_GREEN,
    "WARNING": _Colors.BRIGHT_YELLOW,
    "ERROR": _Colors.BRIGHT_RED,
    "CRITICAL": _Colors.BOLD + _Colors.BG_RED + _Colors.WHITE,
}

LEVEL_ICONS = {
    "DEBUG": ">>",
    "INFO": "**",
    "WARNING": "!!",
    "ERROR": "XX",
    "CRITICAL": "##",
}


class ColoredFormatter(logging.Formatter):
    """Console formatter with ANSI colors and structured layout."""

    def format(self, record: logging.LogRecord) -> str:
        level = record.levelname
        color = LEVEL_COLORS.get(level, _Colors.RESET)
        icon = LEVEL_ICONS.get(level, "  ")
        ts = datetime.now(timezone.utc).strftime("%H:%M:%S")

        name = record.name
        if len(name) > 18:
            name = name[:15] + "..."

        msg = record.getMessage()
        if record.exc_info and not record.exc_text:
            record.exc_text = self.formatException(record.exc_info)
        if record.exc_text:
            msg = f"{msg}\n{record.exc_text}"

        return (
            f"{_Colors.DIM}{ts}{_Colors.RESET} "
            f"{color}{icon}{_Colors.RESET} "
            f"{_Colors.BOLD}{_Colors.BLUE}{name:<18}{_Colors.RESET} "
            f"{color}{msg}{_Colors.RESET}"
        )


class FileFormatter(logging.Formatter):
    """Plain text formatter for log files."""

    def format(self, record: logging.LogRecord) -> str:
        ts = datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M:%S")
        msg = record.getMessage()
        if record.exc_info and not record.exc_text:
            record.exc_text = self.formatException(record.exc_info)
        if record.exc_text:
            msg = f"{msg}\n{record.exc_text}"
        return f"[{ts}] [{record.levelname:<8}] {record.name}: {msg}"


def _setup_root_logger() -> None:
    """Initialize the root logger with console and file handlers."""
    root = logging.getLogger()

    if root.handlers:
        return

    root.setLevel(logging.DEBUG)

    # Console handler
    console_handler = logging.StreamHandler(sys.stdout)
    console_handler.setLevel(logging.INFO)
    console_handler.setFormatter(ColoredFormatter())
    root.addHandler(console_handler)

    # File handler
    log_dir = os.path.join(os.path.dirname(os.path.dirname(__file__)), "logs")
    os.makedirs(log_dir, exist_ok=True)
    file_handler = RotatingFileHandler(
        os.path.join(log_dir, "bot.log"),
        maxBytes=5 * 1024 * 1024,  # 5 MB
        backupCount=5,
        encoding="utf-8",
    )
    file_handler.setLevel(logging.DEBUG)
    file_handler.setFormatter(FileFormatter())
    root.addHandler(file_handler)

    # Silence noisy libs
    logging.getLogger("discord").setLevel(logging.WARNING)
    logging.getLogger("discord.http").setLevel(logging.WARNING)
    logging.getLogger("motor").setLevel(logging.WARNING)
    logging.getLogger("pymongo").setLevel(logging.WARNING)


_setup_root_logger()


def get_logger(name: str) -> logging.Logger:
    """Get a named logger."""
    return logging.getLogger(name)
