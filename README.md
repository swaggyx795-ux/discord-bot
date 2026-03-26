# Animal Sim: Underwater Bot 🌊🦈🐬

A custom Discord bot tailored for the "Animal Sim: Underwater" Roblox community. Built with Discord.js and features built-in moderation, fun roleplay commands, and integrations with Roblox playtime tracking.

## Setup Instructions

1. **Install Dependencies:**
   Make sure you have Node.js installed, then run:
   ```bash
   npm install
   ```

2. **Environment Variables:**
   Create a `.env` file in the root directory with the following variables:
   ```env
   DISCORD_TOKEN=your_discord_bot_token_here
   CLIENT_ID=your_bot_client_id_here
   GUILD_ID=your_test_server_id_here
   PORT=3000
   ```

3. **Deploy Commands:**
   Before running the bot for the first time or when adding/updating commands, run:
   ```bash
   node deploy-commands.js
   ```

4. **Start the Bot:**
   Run the bot:
   ```bash
   node index.js
   ```

## Database and Tracking Setup

This bot uses SQLite to store warnings and playtime data locally in a `database.sqlite` file, which is automatically generated when the bot starts.

### Warnings Database
- Handled internally by the bot when using `/warn`.
- When a user reaches 3 warnings, the bot will automatically issue a ban (if it has permissions).

### Roblox Playtime Webhook Setup
To track playtime, the bot spins up a local Express server alongside the Discord client. This server listens for webhooks from a Roblox server.

**Roblox Script Setup Example (Luau):**
Place this script in `ServerScriptService` to send HTTP requests to your bot's public IP or domain.

```lua
local HttpService = game:GetService("HttpService")
local Players = game:GetService("Players")

-- Replace with your Bot's hosted URL/IP where Express is running
local WEBHOOK_URL = "http://your-bot-ip:3000/roblox"

Players.PlayerAdded:Connect(function(player)
    local data = { username = player.Name }
    pcall(function()
        HttpService:PostAsync(
            WEBHOOK_URL .. "/join",
            HttpService:JSONEncode(data),
            Enum.HttpContentType.ApplicationJson
        )
    end)
end)

Players.PlayerRemoving:Connect(function(player)
    local data = { username = player.Name }
    pcall(function()
        HttpService:PostAsync(
            WEBHOOK_URL .. "/leave",
            HttpService:JSONEncode(data),
            Enum.HttpContentType.ApplicationJson
        )
    end)
end)
```

## Features List

**Moderation:**
- `/ban [user] [reason]`
- `/kick [user] [reason]`
- `/warn [user] [reason]` (Stores warnings, auto-bans at 3 strikes)

**Utility:**
- `/track [roblox_username]` (Checks playtime based on webhook data)
- `/users [channel]` (Scans a channel for "Roblox Username: [Name]" using Regex)

**Fun/Server:**
- `/dive` (RNG depth and sea creatures)
- `/bite [user]` (Roleplay combat action)
- `/serverinfo` (Clean embed of server stats)
