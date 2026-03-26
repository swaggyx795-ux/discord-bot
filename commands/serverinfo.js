const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('serverinfo')
        .setDescription('Displays information about the current Discord server. 🌊'),
    async execute(interaction) {
        const guild = interaction.guild;
        const owner = await guild.fetchOwner();

        // Members stats
        const memberCount = guild.memberCount;
        const botCount = guild.members.cache.filter(m => m.user.bot).size;
        const humanCount = memberCount - botCount;

        // Channel stats
        const textChannels = guild.channels.cache.filter(c => c.type === 0).size; // GUILD_TEXT
        const voiceChannels = guild.channels.cache.filter(c => c.type === 2).size; // GUILD_VOICE
        const totalChannels = guild.channels.cache.size;

        const embed = new EmbedBuilder()
            .setTitle(`Server Information for ${guild.name} 🌊`)
            .setThumbnail(guild.iconURL({ dynamic: true }))
            .setColor('#0000FF') // Blue
            .addFields(
                { name: 'Server Owner', value: `${owner.user.tag}`, inline: true },
                { name: 'Server ID', value: `${guild.id}`, inline: true },
                { name: 'Created On', value: `<t:${Math.floor(guild.createdTimestamp / 1000)}:D>`, inline: true },
                { name: 'Members', value: `Total: ${memberCount}\nHumans: ${humanCount}\nBots: ${botCount}`, inline: true },
                { name: 'Channels', value: `Total: ${totalChannels}\nText: ${textChannels}\nVoice: ${voiceChannels}`, inline: true },
                { name: 'Roles', value: `${guild.roles.cache.size}`, inline: true },
                { name: 'Boost Level', value: `${guild.premiumTier}`, inline: true }
            )
            .setTimestamp()
            .setFooter({ text: 'Animal Sim: Underwater' });

        await interaction.reply({ embeds: [embed] });
    },
};
