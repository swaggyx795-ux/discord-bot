const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('bite')
        .setDescription('Bite another user! Ouch! 🦈')
        .addUserOption(option =>
            option.setName('target')
                .setDescription('The user to bite')
                .setRequired(true)),
    async execute(interaction) {
        const target = interaction.options.getUser('target');

        if (target.id === interaction.user.id) {
            return interaction.reply({ content: 'You bit yourself? Weird... 🦈', ephemeral: true });
        }

        const embed = new EmbedBuilder()
            .setTitle(`Chomp! 🦷`)
            .setDescription(`**${interaction.user.username}** bit **${target.username}**! Ouch! 🦈🩸`)
            .setColor('#FF0000') // Red for blood/bite
            .setImage('https://media.giphy.com/media/l41YwRk1XF9X8f/giphy.gif') // Example shark bite gif
            .setTimestamp()
            .setFooter({ text: 'Animal Sim: Underwater' });

        await interaction.reply({ embeds: [embed] });
    },
};
