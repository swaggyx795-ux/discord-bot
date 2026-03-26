const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');
const { addWarning, getWarningCount } = require('../db');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('warn')
        .setDescription('Warns a user. 3 warnings result in an automatic ban. 🌊')
        .addUserOption(option =>
            option.setName('user')
                .setDescription('The user to warn')
                .setRequired(true))
        .addStringOption(option =>
            option.setName('reason')
                .setDescription('The reason for the warning')
                .setRequired(true))
        .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers),
    async execute(interaction) {
        const user = interaction.options.getUser('user');
        const reason = interaction.options.getString('reason');
        const member = await interaction.guild.members.fetch(user.id).catch(() => null);

        if (!member) {
            return interaction.reply({ content: "User not found or not in this server.", ephemeral: true });
        }

        try {
            await addWarning(user.id, interaction.guildId, reason);
            const warningCount = await getWarningCount(user.id, interaction.guildId);

            const embed = new EmbedBuilder()
                .setTitle('User Warned 🌊')
                .setColor('#008080') // Teal
                .setThumbnail(user.displayAvatarURL())
                .addFields(
                    { name: 'User', value: `${user.tag}`, inline: true },
                    { name: 'Moderator', value: `${interaction.user.tag}`, inline: true },
                    { name: 'Reason', value: reason },
                    { name: 'Total Warnings', value: `${warningCount}/3`, inline: true }
                )
                .setTimestamp()
                .setFooter({ text: 'Animal Sim: Underwater' });

            if (warningCount >= 3) {
                if (member.bannable) {
                    await member.ban({ reason: `Auto-banned for reaching 3 warnings.` });
                    embed.addFields({ name: 'Action Taken', value: 'User has been automatically banned for reaching 3 warnings. 🦈' });
                    embed.setColor('#FF0000'); // Red for ban
                } else {
                    embed.addFields({ name: 'Action Taken', value: 'User reached 3 warnings but I lack permissions to ban them. ⚠️' });
                }
            }

            await interaction.reply({ embeds: [embed] });
        } catch (error) {
            console.error('Error handling warning:', error);
            await interaction.reply({ content: 'There was an error while trying to process the warning. 🌊', ephemeral: true });
        }
    },
};
