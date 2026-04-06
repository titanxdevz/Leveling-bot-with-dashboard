from __future__ import annotations
import asyncio
from aiohttp import web
import discord
from discord.ext import commands
import time
import os
import aiohttp
from config import Config
from database import Database

class APIServer(commands.Cog):
    def __init__(self, bot: commands.Bot):
        self.bot = bot
        self.db = Database.get_instance()
        self.app = web.Application(middlewares=[self.cors_middleware])
        self.app.router.add_get('/api/guilds', self.get_guilds)
        self.app.router.add_get('/api/guilds/{guild_id}', self.get_guild_config)
        self.app.router.add_get('/api/guilds/{guild_id}/channels', self.get_guild_channels)
        self.app.router.add_post('/api/guilds/{guild_id}/config', self.update_guild_config)
        self.app.router.add_post('/api/auth', self.auth_exchange)
        self.app.router.add_get('/api/stats', self.get_stats)
        self.start_time = time.time()
        self.runner = None

    @web.middleware
    async def cors_middleware(self, request, handler):
        if request.method == 'OPTIONS':
            response = web.Response(status=200)
        else:
            try:
                response = await handler(request)
            except web.HTTPException as ex:
                response = ex
        response.headers['Access-Control-Allow-Origin'] = '*'
        response.headers['Access-Control-Allow-Methods'] = 'GET, POST, PUT, DELETE, OPTIONS'
        response.headers['Access-Control-Allow-Headers'] = 'Content-Type, Authorization'
        return response

    async def get_guilds(self, request):
        user_id = request.query.get('user_id')
        guilds_data = []
        for guild in self.bot.guilds:
            member = guild.get_member(int(user_id)) if user_id and user_id.isdigit() else None
            can_manage = False
            if member and member.guild_permissions.manage_guild:
                can_manage = True
            if not user_id:
                can_manage = True
            
            if can_manage:
                guilds_data.append({
                    "id": str(guild.id),
                    "name": guild.name,
                    "icon": guild.icon.url if guild.icon else None
                })
        return web.json_response(guilds_data)

    async def get_guild_config(self, request):
        guild_id = request.match_info['guild_id']
        config = await self.db.get_guild_config(guild_id)
        config['_id'] = str(config.get('_id', ''))
        return web.json_response(config)

    async def get_guild_channels(self, request):
        guild_id = request.match_info['guild_id']
        guild = self.bot.get_guild(int(guild_id))
        channels = []
        if guild:
            for channel in guild.text_channels:
                channels.append({"id": str(channel.id), "name": channel.name})
        return web.json_response(channels)

    async def auth_exchange(self, request):
        data = await request.json()
        code = data.get('code')
        redirect_uri = data.get('redirect_uri')
        
        async with aiohttp.ClientSession() as session:
            oauth_data = {
                'client_id': os.getenv('CLIENT_ID'),
                'client_secret': os.getenv('CLIENT_SECRET'),
                'grant_type': 'authorization_code',
                'code': code,
                'redirect_uri': redirect_uri
            }
            async with session.post('https://discord.com/api/oauth2/token', data=oauth_data) as resp:
                resp_json = await resp.json()
                if resp.status == 200:
                    return web.json_response(resp_json)
                else:
                    return web.json_response(resp_json, status=resp.status)

    async def update_guild_config(self, request):
        guild_id = request.match_info['guild_id']
        auth_header = request.headers.get('Authorization')

        if not auth_header:
            return web.json_response({"error": "Unauthorized"}, status=401)
            
        async with aiohttp.ClientSession() as session:
            async with session.get('https://discord.com/api/users/@me/guilds', headers={'Authorization': auth_header}) as resp:
                if resp.status != 200:
                    return web.json_response({"error": "Invalid token"}, status=401)
                user_guilds = await resp.json()
                
        has_access = False
        for g in user_guilds:
            if g['id'] == guild_id and (int(g['permissions']) & 0x20) == 0x20:
                has_access = True
                break
                
        if not has_access:
            return web.json_response({"error": "Missing MANAGE_GUILD permissions"}, status=403)

        data = await request.json()
        await self.db.update_guild_config(guild_id, data)
        return web.json_response({"success": True})

    async def get_stats(self, request):
        uptime_seconds = int(time.time() - self.start_time)
        db_status = "Operational"
        try:
            await self.db.db.command('ping')
        except Exception:
            db_status = "Degraded"
        
        member_count = sum(guild.member_count for guild in self.bot.guilds if guild.member_count)
        
        return web.json_response({
            "latency_ms": round(self.bot.latency * 1000),
            "uptime_seconds": uptime_seconds,
            "users": member_count,
            "servers": len(self.bot.guilds),
            "db_status": db_status
        })

    async def start_server(self):
        self.runner = web.AppRunner(self.app)
        await self.runner.setup()
        site = web.TCPSite(self.runner, '0.0.0.0', 8080)
        await site.start()

    async def cog_load(self):
        self.bot.loop.create_task(self.start_server())

    async def cog_unload(self):
        if self.runner:
            asyncio.create_task(self.runner.cleanup())

    @commands.hybrid_command(name="dashboard", description="Get the link to the web dashboard")
    async def dashboard_cmd(self, ctx: commands.Context):
        embed = discord.Embed(
            title="Web Dashboard",
            description="Manage your server settings and edit your rank cards online!",
            color=Config.COLOR_PRIMARY,
            url="http://localhost:5173"
        )
        embed.add_field(name="Link", value="[Click here to open Dashboard](http://localhost:5173)")
        await ctx.reply(embed=embed)

async def setup(bot: commands.Bot):
    await bot.add_cog(APIServer(bot))
