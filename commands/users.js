const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('users')
        .setDescription('Scans a specific channel for Roblox usernames. 🌊')
        .addChannelOption(option =>
            option.setName('channel')
                .setDescription('The channel to scan')
                .setRequired(true))
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages),
    async execute(interaction) {
        const channel = interaction.options.getChannel('channel');

        if (!channel.isTextBased()) {
            return interaction.reply({ content: 'Please select a text channel. 🐬', ephemeral: true });
        }

        await interaction.deferReply(); // Since scanning might take a bit

        try {
            // Fetch the last 100 messages
            const messages = await channel.messages.fetch({ limit: 100 });

            // Regex to match "Roblox Username: [Name]" or "IGN: [Name]"
            // Assuming Roblox usernames are 3-20 characters long, alphanumeric + underscores
            const usernameRegex = /(?:Roblox Username|IGN):\s*([a-zA-Z0-9_]{3,20})/gi;

            const usernamesSet = new Set();

            messages.forEach(msg => {
                let match;
                while ((match = usernameRegex.exec(msg.content)) !== null) {
                    usernamesSet.add(match[1]); // The first capture group is the username
                }
            });

            const usernamesArray = Array.from(usernamesSet);

            const embed = new EmbedBuilder()
                .setTitle(`Scanned Roblox Usernames 🌊`)
                .setDescription(`Found ${usernamesArray.length} unique usernames in the last 100 messages of ${channel}.`)
                .setColor('#0000FF') // Blue
                .setTimestamp()
                .setFooter({ text: 'Animal Sim: Underwater' });

            if (usernamesArray.length > 0) {
                // Chunk the array if there are many to avoid embed field limits (1024 chars per field)
                const chunkSize = 20;
                for (let i = 0; i < usernamesArray.length; i += chunkSize) {
                    const chunk = usernamesArray.slice(i, i + chunkSize);
                    const listString = chunk.map((name, index) => `${i + index + 1}. ${name}`).join('\n');
                    embed.addFields({ name: `Usernames ${i + 1}-${Math.min(i + chunkSize, usernamesArray.length)}`, value: listString });
                }
            } else {
                embed.addFields({ name: 'Usernames', value: 'None found matching the required format. 🐠' });
            }

            await interaction.editReply({ embeds: [embed] });

        } catch (error) {
            console.error('Error scanning channel:', error);
            await interaction.editReply({ content: 'There was an error while trying to scan the channel. 🦈' });
        }
    },
};
