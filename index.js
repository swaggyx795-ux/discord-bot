const { Client, GatewayIntentBits, Collection, EmbedBuilder } = require('discord.js');
require('dotenv').config();
const fs = require('fs');
const path = require('path');
const express = require('express');
const { initDB, updatePlaytimeJoin, updatePlaytimeLeave } = require('./db');

// Initialize Database
initDB();

// Initialize Express for Roblox Webhooks
const app = express();
app.use(express.json());

app.post('/roblox/join', async (req, res) => {
    const { username } = req.body;
    if (!username) return res.status(400).send('Username required');
    try {
        await updatePlaytimeJoin(username);
        res.send({ success: true, message: `Join recorded for ${username}` });
    } catch (error) {
        res.status(500).send('Database error');
    }
});

app.post('/roblox/leave', async (req, res) => {
    const { username } = req.body;
    if (!username) return res.status(400).send('Username required');
    try {
        await updatePlaytimeLeave(username);
        res.send({ success: true, message: `Leave recorded for ${username}` });
    } catch (error) {
        res.status(500).send('Database error');
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Roblox Webhook server running on port ${PORT}`));

// Initialize Discord Client
const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent,
        GatewayIntentBits.GuildMembers
    ]
});

client.commands = new Collection();

// Load Commands dynamically
const commandsPath = path.join(__dirname, 'commands');
if (!fs.existsSync(commandsPath)) fs.mkdirSync(commandsPath);

const commandFiles = fs.readdirSync(commandsPath).filter(file => file.endsWith('.js'));
for (const file of commandFiles) {
    const filePath = path.join(commandsPath, file);
    const command = require(filePath);
    if ('data' in command && 'execute' in command) {
        client.commands.set(command.data.name, command);
    } else {
        console.log(`[WARNING] The command at ${filePath} is missing a required "data" or "execute" property.`);
    }
}

client.once('ready', () => {
    console.log(`🌊 Logged in as ${client.user.tag}! Animal Sim: Underwater Bot is online.`);
});

// Basic command handling structure for the main file
client.on('interactionCreate', async interaction => {
    if (!interaction.isChatInputCommand()) return;

    const command = client.commands.get(interaction.commandName);
    if (!command) return;

    try {
        await command.execute(interaction);
    } catch (error) {
        console.error(error);
        if (interaction.replied || interaction.deferred) {
            await interaction.followUp({ content: 'There was an error while executing this command!', ephemeral: true });
        } else {
            await interaction.reply({ content: 'There was an error while executing this command!', ephemeral: true });
        }
    }
});

client.login(process.env.DISCORD_TOKEN);
