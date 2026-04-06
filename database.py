"""Async MongoDB driver with Motor"""

from __future__ import annotations

from datetime import datetime, timezone
from typing import Any, Optional

import motor.motor_asyncio
from pymongo import IndexModel, ASCENDING, DESCENDING

from config import Config
from utils.logger import get_logger

log = get_logger("database")


class Database:

    _instance: Optional["Database"] = None

    def __init__(self) -> None:
        self.client = motor.motor_asyncio.AsyncIOMotorClient(Config.MONGO_URI)
        self.db = self.client[Config.DB_NAME]
        self.users = self.db[Config.USERS_COL]
        self.guild_config = self.db[Config.GUILD_CONFIG_COL]
        self.premium = self.db[Config.PREMIUM_COL]

    @classmethod
    def get_instance(cls) -> "Database":
        if cls._instance is None:
            cls._instance = cls()
        return cls._instance

    async def setup_indexes(self) -> None:
        await self.users.create_indexes([
            IndexModel([("user_id", ASCENDING), ("guild_id", ASCENDING)], unique=True),
            IndexModel([("guild_id", ASCENDING), ("xp", DESCENDING)]),
        ])
        await self.guild_config.create_indexes([IndexModel([("guild_id", ASCENDING)], unique=True)])
        await self.premium.create_indexes([
            IndexModel([("user_id", ASCENDING)], unique=True),
            IndexModel([("guild_id", ASCENDING)]),
        ])
        log.info("Database indexes created successfully")

    async def get_user(self, user_id: str, guild_id: str) -> dict[str, Any]:
        user = await self.users.find_one({"user_id": user_id, "guild_id": guild_id})
        if user is None:
            user = {"user_id": user_id, "guild_id": guild_id, "xp": 0, "level": 0, "last_xp_time": datetime(2000, 1, 1, tzinfo=timezone.utc)}
            await self.users.insert_one(user)
        return user

    async def add_xp(self, user_id: str, guild_id: str, amount: int) -> dict[str, Any]:
        result = await self.users.find_one_and_update(
            {"user_id": user_id, "guild_id": guild_id},
            {"$inc": {"xp": amount}, "$set": {"last_xp_time": datetime.now(timezone.utc)}, "$setOnInsert": {"level": 0}},
            upsert=True,
            return_document=True,
        )
        return result

    async def set_xp(self, user_id: str, guild_id: str, amount: int) -> None:
        await self.users.update_one({"user_id": user_id, "guild_id": guild_id}, {"$set": {"xp": amount}}, upsert=True)

    async def set_level(self, user_id: str, guild_id: str, level: int) -> None:
        from utils.helpers import xp_for_level
        xp_needed = xp_for_level(level)
        await self.users.update_one({"user_id": user_id, "guild_id": guild_id}, {"$set": {"level": level, "xp": xp_needed}}, upsert=True)

    async def update_level(self, user_id: str, guild_id: str, level: int) -> None:
        await self.users.update_one({"user_id": user_id, "guild_id": guild_id}, {"$set": {"level": level}})

    async def reset_user(self, user_id: str, guild_id: str) -> None:
        await self.users.delete_one({"user_id": user_id, "guild_id": guild_id})

    async def reset_guild(self, guild_id: str) -> int:
        result = await self.users.delete_many({"guild_id": guild_id})
        return result.deleted_count

    async def get_leaderboard(self, guild_id: str, limit: int = 10) -> list[dict[str, Any]]:
        cursor = self.users.find({"guild_id": guild_id}).sort("xp", DESCENDING).limit(limit)
        return await cursor.to_list(length=limit)

    async def get_rank(self, user_id: str, guild_id: str) -> int:
        user = await self.get_user(user_id, guild_id)
        count = await self.users.count_documents({"guild_id": guild_id, "xp": {"$gt": user["xp"]}})
        return count + 1

    async def get_guild_config(self, guild_id: str) -> dict[str, Any]:
        config = await self.guild_config.find_one({"guild_id": guild_id})
        if config is None:
            config = {
                "guild_id": guild_id,
                "xp_enabled": True,
                "xp_min": Config.DEFAULT_XP_MIN,
                "xp_max": Config.DEFAULT_XP_MAX,
                "cooldown": Config.DEFAULT_COOLDOWN,
                "ignored_channels": [],
                "ignored_roles": [],
                "boosters": [],
                "levelup_channel": None,
                "levelup_message": Config.DEFAULT_LEVELUP_MSG,
                "levelup_enabled": True,
                "levelup_dm": False,
                "levelup_autodelete": 10,
                "level_roles": [],
                "role_stack": True,
            }
            await self.guild_config.insert_one(config)
        return config

    async def update_guild_config(self, guild_id: str, update: dict[str, Any]) -> None:
        await self.guild_config.update_one({"guild_id": guild_id}, {"$set": update}, upsert=True)

    async def add_to_guild_array(self, guild_id: str, field: str, value: Any) -> None:
        await self.guild_config.update_one({"guild_id": guild_id}, {"$addToSet": {field: value}}, upsert=True)

    async def remove_from_guild_array(self, guild_id: str, field: str, value: Any) -> None:
        await self.guild_config.update_one({"guild_id": guild_id}, {"$pull": {field: value}})

    async def get_premium_user(self, user_id: str) -> Optional[dict[str, Any]]:
        return await self.premium.find_one({"user_id": user_id})

    async def get_premium_guild(self, guild_id: str) -> Optional[dict[str, Any]]:
        return await self.premium.find_one({"guild_id": guild_id})

    async def set_premium(self, user_id: str, guild_id: str, tier: str, expires: Optional[datetime] = None) -> None:
        await self.premium.update_one(
            {"user_id": user_id},
            {"$set": {"user_id": user_id, "guild_id": guild_id, "tier": tier, "activated_at": datetime.now(timezone.utc), "expires_at": expires}},
            upsert=True,
        )

    async def remove_premium(self, user_id: str) -> None:
        await self.premium.delete_one({"user_id": user_id})

    async def is_premium(self, guild_id: str) -> tuple[bool, Optional[str]]:
        doc = await self.premium.find_one({"guild_id": guild_id})
        if doc is None:
            return False, None
        if doc.get("expires_at") and doc["expires_at"] < datetime.now(timezone.utc):
            await self.premium.delete_one({"_id": doc["_id"]})
            return False, None
        return True, doc.get("tier", "bronze")
