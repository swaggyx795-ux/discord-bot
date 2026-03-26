const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('kick')
        .setDescription('Kicks a user from the server. 🐬')
        .addUserOption(option =>
            option.setName('user')
                .setDescription('The user to kick')
                .setRequired(true))
        .addStringOption(option =>
            option.setName('reason')
                .setDescription('The reason for the kick')
                .setRequired(false))
        .setDefaultMemberPermissions(PermissionFlagsBits.KickMembers),
    async execute(interaction) {
        const user = interaction.options.getUser('user');
        const reason = interaction.options.getString('reason') ?? 'No reason provided';
        const member = await interaction.guild.members.fetch(user.id).catch(() => null);

        if (!member) {
            return interaction.reply({ content: "User not found or not in this server.", ephemeral: true });
        }

        if (!member.kickable) {
            return interaction.reply({ content: "I don't have permission to kick this user. 🐬", ephemeral: true });
        }

        const embed = new EmbedBuilder()
            .setTitle('User Kicked 🐬')
            .setColor('#0000FF') // Blue
            .setThumbnail(user.displayAvatarURL())
            .addFields(
                { name: 'User', value: `${user.tag}`, inline: true },
                { name: 'Moderator', value: `${interaction.user.tag}`, inline: true },
                { name: 'Reason', value: reason }
            )
            .setTimestamp()
            .setFooter({ text: 'Animal Sim: Underwater' });

        await member.kick({ reason });
        await interaction.reply({ embeds: [embed] });
    },
};
