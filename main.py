import asyncio
import logging
import os
import uvicorn
from fastapi import FastAPI, HTTPException, Request
from pydantic import BaseModel
import discord
from discord.ext import commands
from dotenv import load_dotenv

import database

# Load environment variables
load_dotenv()

DISCORD_TOKEN = os.getenv("DISCORD_TOKEN")

# Set up logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("animal_sim_bot")

# --- Discord Bot Setup ---
intents = discord.Intents.default()
intents.message_content = True
intents.members = True

class AnimalSimBot(commands.Bot):
    def __init__(self):
        super().__init__(command_prefix="!", intents=intents)

    async def setup_hook(self):
        # Initialize database
        await database.init_db()
        logger.info("Database initialized.")

        # Load Cogs
        for filename in os.listdir('./cogs'):
            if filename.endswith('.py'):
                await self.load_extension(f'cogs.{filename[:-3]}')
                logger.info(f"Loaded cog: {filename}")

        # Sync slash commands
        await self.tree.sync()
        logger.info("Slash commands synced.")

    async def on_ready(self):
        logger.info(f'Logged in as {self.user} (ID: {self.user.id})')
        await self.change_presence(activity=discord.Game(name="Animal Sim: Underwater 🦈"))

bot = AnimalSimBot()

# --- FastAPI Setup for Playtime Webhooks ---
app = FastAPI(title="Animal Sim Bot API")

class PlaytimeWebhook(BaseModel):
    roblox_user_id: int
    action: str  # "join" or "leave"
    timestamp: int # Unix timestamp in seconds

@app.post("/webhook/playtime")
async def playtime_webhook(data: PlaytimeWebhook):
    """
    Webhook endpoint for Roblox to send Join/Leave events.
    Expected JSON:
    {
        "roblox_user_id": 123456,
        "action": "join",
        "timestamp": 1690000000
    }
    """
    if data.action.lower() == "join":
        await database.update_playtime_join(data.roblox_user_id, data.timestamp)
        return {"status": "success", "message": f"Join recorded for user {data.roblox_user_id}"}
    elif data.action.lower() == "leave":
        success = await database.update_playtime_leave(data.roblox_user_id, data.timestamp)
        if success:
            return {"status": "success", "message": f"Leave recorded for user {data.roblox_user_id}"}
        else:
            return {"status": "error", "message": "No join record found for this user."}
    else:
        raise HTTPException(status_code=400, detail="Invalid action. Must be 'join' or 'leave'.")

# --- Run both Bot and API ---
async def run_bot():
    if not DISCORD_TOKEN:
        logger.error("No DISCORD_TOKEN found in .env file.")
        return
    await bot.start(DISCORD_TOKEN)

async def main():
    # Run FastAPI server and Discord bot concurrently
    config = uvicorn.Config(app, host="0.0.0.0", port=8000, log_level="info")
    server = uvicorn.Server(config)

    # Run them in the same event loop
    await asyncio.gather(
        run_bot(),
        server.serve()
    )

if __name__ == "__main__":
    try:
        asyncio.run(main())
    except KeyboardInterrupt:
        logger.info("Bot shutting down...")
