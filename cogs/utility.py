import discord
from discord import app_commands
from discord.ext import commands
import re

import database

UNDERWATER_COLOR = 0x008080 # Teal

class Utility(commands.Cog):
    def __init__(self, bot):
        self.bot = bot

    @app_commands.command(name="track", description="Check how long a user has played Animal Sim: Underwater.")
    @app_commands.describe(roblox_user_id="The Roblox User ID to check")
    async def track(self, interaction: discord.Interaction, roblox_user_id: int):
        await interaction.response.defer()

        total_seconds = await database.get_total_playtime(roblox_user_id)

        if total_seconds == 0:
            await interaction.followup.send(f"🌊 I don't have any playtime recorded for Roblox ID `{roblox_user_id}`. Make sure they have joined the game recently!")
            return

        # Convert seconds to hours, minutes, seconds
        hours, remainder = divmod(total_seconds, 3600)
        minutes, seconds = divmod(remainder, 60)

        time_string = ""
        if hours > 0:
            time_string += f"{int(hours)}h "
        if minutes > 0:
            time_string += f"{int(minutes)}m "
        time_string += f"{int(seconds)}s"

        embed = discord.Embed(
            title="⏱️ Playtime Tracker 🐬",
            description=f"**Roblox User ID:** `{roblox_user_id}`\n**Total Time:** {time_string}",
            color=UNDERWATER_COLOR
        )
        embed.set_footer(text="Playtime is tracked automatically when users join/leave the game.")

        await interaction.followup.send(embed=embed)

    @app_commands.command(name="users", description="Scans a channel for Roblox usernames and lists them.")
    @app_commands.describe(channel="The channel to scan")
    async def users(self, interaction: discord.Interaction, channel: discord.TextChannel):
        await interaction.response.defer()

        # Regex to match "Roblox Username: [Name]" or "IGN: [Name]"
        # Matches alphanumeric and underscores, length 3-20
        username_pattern = re.compile(r"(?i)(?:roblox username:|ign:)\s*([a-zA-Z0-9_]{3,20})")

        usernames = []
        try:
            # Fetch last 100 messages
            async for message in channel.history(limit=100):
                if message.author.bot:
                    continue

                match = username_pattern.search(message.content)
                if match:
                    username = match.group(1)
                    # Avoid duplicates
                    if username not in usernames:
                        usernames.append(username)
        except discord.Forbidden:
            await interaction.followup.send(f"❌ I don't have permission to read messages in {channel.mention}.")
            return
        except Exception as e:
            await interaction.followup.send(f"❌ An error occurred: {e}")
            return

        if not usernames:
            await interaction.followup.send(f"🌊 No valid Roblox usernames found in the last 100 messages of {channel.mention}.")
            return

        # Format list
        description = "\n".join([f"{i+1}. {name}" for i, name in enumerate(usernames)])

        embed = discord.Embed(
            title=f"📋 Scanned Usernames from #{channel.name}",
            description=description,
            color=UNDERWATER_COLOR
        )
        embed.set_footer(text=f"Found {len(usernames)} unique username(s).")

        await interaction.followup.send(embed=embed)

async def setup(bot):
    await bot.add_cog(Utility(bot))
