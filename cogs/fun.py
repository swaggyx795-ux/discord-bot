import discord
from discord import app_commands
from discord.ext import commands
import random
import datetime

UNDERWATER_COLOR = 0x008080 # Teal

class Fun(commands.Cog):
    def __init__(self, bot):
        self.bot = bot

    @app_commands.command(name="dive", description="Dive deep underwater and see what you find!")
    async def dive(self, interaction: discord.Interaction):
        depth = random.randint(10, 5000)

        # Decide what creature based on depth (just for fun logic)
        if depth < 50:
            creatures = ["a playful Dolphin 🐬", "a school of colorful Clownfish 🐠", "a Sea Turtle 🐢"]
        elif depth < 500:
            creatures = ["a Great White Shark 🦈", "a mysterious Octopus 🐙", "a large Stingray 🪼"]
        elif depth < 2000:
            creatures = ["a Giant Squid 🦑", "a glowing Anglerfish 🐟", "a strange Deep Sea Jellyfish 🪼"]
        else:
            creatures = ["a terrifying Kraken 🦑", "an ancient Megalodon 🦈", "an undiscovered Leviathan 🐉"]

        creature = random.choice(creatures)

        embed = discord.Embed(
            title="🤿 Deep Dive",
            description=f"You dove **{depth} meters** into the depths and encountered **{creature}**!",
            color=UNDERWATER_COLOR
        )
        await interaction.response.send_message(embed=embed)

    @app_commands.command(name="bite", description="Bite another user! (Roleplay)")
    @app_commands.describe(user="The user you want to bite")
    async def bite(self, interaction: discord.Interaction, user: discord.Member):
        if user == interaction.user:
            await interaction.response.send_message("You tried to bite yourself... why? 🦈", ephemeral=True)
            return

        embed = discord.Embed(
            description=f"**{interaction.user.display_name}** bit **{user.display_name}**! Ouch! 🦈",
            color=UNDERWATER_COLOR
        )
        await interaction.response.send_message(embed=embed)

    @app_commands.command(name="serverinfo", description="Displays information about the server.")
    async def serverinfo(self, interaction: discord.Interaction):
        guild = interaction.guild

        embed = discord.Embed(
            title=f"🌊 {guild.name} Server Info 🌊",
            color=UNDERWATER_COLOR,
            timestamp=datetime.datetime.now(datetime.timezone.utc)
        )

        if guild.icon:
            embed.set_thumbnail(url=guild.icon.url)

        embed.add_field(name="Owner", value=guild.owner.mention if guild.owner else "Unknown", inline=True)
        embed.add_field(name="Members", value=str(guild.member_count), inline=True)
        embed.add_field(name="Creation Date", value=guild.created_at.strftime("%B %d, %Y"), inline=False)
        embed.add_field(name="Roles", value=str(len(guild.roles)), inline=True)
        embed.add_field(name="Channels", value=str(len(guild.channels)), inline=True)

        embed.set_footer(text=f"Server ID: {guild.id}")

        await interaction.response.send_message(embed=embed)

async def setup(bot):
    await bot.add_cog(Fun(bot))
