const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { getPlaytime } = require('../db');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('track')
        .setDescription('Shows how long a user has played Animal Sim: Underwater. 🌊')
        .addStringOption(option =>
            option.setName('roblox_username')
                .setDescription('The Roblox username to check')
                .setRequired(true)),
    async execute(interaction) {
        const username = interaction.options.getString('roblox_username');

        try {
            const totalMinutes = await getPlaytime(username);

            let playtimeString = '';
            if (totalMinutes === 0) {
                playtimeString = 'No recorded playtime found. 🦈';
            } else if (totalMinutes < 60) {
                playtimeString = `${totalMinutes} minutes 🐠`;
            } else {
                const hours = Math.floor(totalMinutes / 60);
                const minutes = totalMinutes % 60;
                playtimeString = `${hours} hours and ${minutes} minutes 🐬`;
            }

            const embed = new EmbedBuilder()
                .setTitle(`Playtime Tracking 🌊`)
                .setColor('#008080') // Teal
                .addFields(
                    { name: 'Roblox User', value: username, inline: true },
                    { name: 'Total Time Played', value: playtimeString, inline: true }
                )
                .setTimestamp()
                .setFooter({ text: 'Animal Sim: Underwater' });

            await interaction.reply({ embeds: [embed] });

        } catch (error) {
            console.error('Error fetching playtime:', error);
            await interaction.reply({ content: 'There was an error while trying to fetch playtime. 🌊', ephemeral: true });
        }
    },
};
