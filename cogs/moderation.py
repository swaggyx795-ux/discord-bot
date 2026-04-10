import discord
from discord import app_commands
from discord.ext import commands
import os

import database

# Use a cool deep blue/teal color for embeds
UNDERWATER_COLOR = 0x008080 # Teal
WARNING_COLOR = 0xffa500 # Orange for warning
DANGER_COLOR = 0xff0000 # Red for ban/kick

class Moderation(commands.Cog):
    def __init__(self, bot):
        self.bot = bot

    def create_embed(self, title, description, color, user=None):
        embed = discord.Embed(title=title, description=description, color=color)
        if user:
            embed.set_thumbnail(url=user.display_avatar.url)
        return embed

    @app_commands.command(name="ban", description="Ban a user from the server.")
    @app_commands.describe(user="The user to ban", reason="The reason for the ban")
    @app_commands.checks.has_permissions(ban_members=True)
    async def ban(self, interaction: discord.Interaction, user: discord.Member, reason: str = "No reason provided."):
        if user.top_role >= interaction.user.top_role:
            await interaction.response.send_message("❌ You cannot ban this user because their role is equal or higher than yours.", ephemeral=True)
            return

        try:
            await user.ban(reason=reason)
            embed = self.create_embed(
                title="🦈 User Banned 🌊",
                description=f"**User:** {user.mention}\n**Reason:** {reason}\n**Moderator:** {interaction.user.mention}",
                color=DANGER_COLOR,
                user=user
            )
            await interaction.response.send_message(embed=embed)
        except discord.Forbidden:
            await interaction.response.send_message("❌ I do not have permission to ban this user.", ephemeral=True)
        except Exception as e:
            await interaction.response.send_message(f"❌ An error occurred: {e}", ephemeral=True)

    @app_commands.command(name="kick", description="Kick a user from the server.")
    @app_commands.describe(user="The user to kick", reason="The reason for the kick")
    @app_commands.checks.has_permissions(kick_members=True)
    async def kick(self, interaction: discord.Interaction, user: discord.Member, reason: str = "No reason provided."):
        if user.top_role >= interaction.user.top_role:
            await interaction.response.send_message("❌ You cannot kick this user because their role is equal or higher than yours.", ephemeral=True)
            return

        try:
            await user.kick(reason=reason)
            embed = self.create_embed(
                title="👢 User Kicked 🌊",
                description=f"**User:** {user.mention}\n**Reason:** {reason}\n**Moderator:** {interaction.user.mention}",
                color=DANGER_COLOR,
                user=user
            )
            await interaction.response.send_message(embed=embed)
        except discord.Forbidden:
            await interaction.response.send_message("❌ I do not have permission to kick this user.", ephemeral=True)
        except Exception as e:
            await interaction.response.send_message(f"❌ An error occurred: {e}", ephemeral=True)

    @app_commands.command(name="warn", description="Warn a user. Reaching 3 warnings results in an automatic ban.")
    @app_commands.describe(user="The user to warn", reason="The reason for the warning")
    @app_commands.checks.has_permissions(kick_members=True) # Or any mod perm
    async def warn(self, interaction: discord.Interaction, user: discord.Member, reason: str = "No reason provided."):
        if user.top_role >= interaction.user.top_role:
            await interaction.response.send_message("❌ You cannot warn this user because their role is equal or higher than yours.", ephemeral=True)
            return

        # Add warning to DB
        total_warnings = await database.add_warning(user.id, reason)

        # Create embed receipt
        embed = self.create_embed(
            title="⚠️ User Warned 🌊",
            description=f"**User:** {user.mention}\n**Reason:** {reason}\n**Total Warnings:** {total_warnings}/3\n**Moderator:** {interaction.user.mention}",
            color=WARNING_COLOR,
            user=user
        )

        await interaction.response.send_message(embed=embed)

        # Check for auto-ban
        if total_warnings >= 3:
            try:
                ban_reason = f"Auto-ban: Reached 3 warnings. Last warning reason: {reason}"
                await user.ban(reason=ban_reason)

                ban_embed = self.create_embed(
                    title="⚖️ Justice Served: Auto-Ban 🦈",
                    description=f"**{user.name}** has reached 3 warnings and was automatically banned from the server.",
                    color=DANGER_COLOR,
                    user=user
                )

                # Send to current channel (where final warning was issued)
                await interaction.followup.send(embed=ban_embed)

                # Optional: Send to mod log channel
                mod_log_channel_id = os.getenv("MOD_LOG_CHANNEL_ID")
                if mod_log_channel_id:
                    try:
                        log_channel = self.bot.get_channel(int(mod_log_channel_id))
                        if log_channel:
                            await log_channel.send(embed=ban_embed)
                    except ValueError:
                        pass # Invalid channel ID in .env

            except discord.Forbidden:
                await interaction.followup.send(f"⚠️ {user.mention} reached 3 warnings, but I don't have permission to ban them!")
            except Exception as e:
                await interaction.followup.send(f"⚠️ An error occurred while trying to auto-ban {user.mention}: {e}")

    # Global Error Handler for Moderation Commands
    @ban.error
    @kick.error
    @warn.error
    async def mod_error_handler(self, interaction: discord.Interaction, error: app_commands.AppCommandError):
        if isinstance(error, app_commands.MissingPermissions):
            await interaction.response.send_message("❌ You do not have permission to use this command.", ephemeral=True)
        else:
            await interaction.response.send_message(f"❌ An unexpected error occurred: {error}", ephemeral=True)

async def setup(bot):
    await bot.add_cog(Moderation(bot))
