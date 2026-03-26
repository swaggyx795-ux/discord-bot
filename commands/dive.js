const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('dive')
        .setDescription('Takes a random dive underwater. 🌊'),
    async execute(interaction) {
        const depths = [
            { meters: 10, creatures: ['a colorful Clownfish 🐠', 'a small sea turtle 🐢', 'a playful dolphin 🐬', 'a sneaky Great White Shark 🦈'] },
            { meters: 50, creatures: ['a pod of Orcas 🐋', 'a fast sailfish 🐟', 'a strange looking Manta Ray 🌊'] },
            { meters: 150, creatures: ['a sleepy octopus 🐙', 'a school of Tuna 🐟', 'a Tiger Shark 🦈'] },
            { meters: 400, creatures: ['a glowing Anglerfish 🐡', 'a mysterious Vampire Squid 🦑', 'a deep sea jelly 🪼'] },
            { meters: 1000, creatures: ['a Giant Squid 🦑', 'a terrifying Goblin Shark 🦈', 'the legendary Megalodon! 🦷'] }
        ];

        // Randomly select depth level
        const randomDepthLevel = depths[Math.floor(Math.random() * depths.length)];
        // Add random variation to depth
        const depth = randomDepthLevel.meters + Math.floor(Math.random() * (randomDepthLevel.meters * 0.2));

        const creature = randomDepthLevel.creatures[Math.floor(Math.random() * randomDepthLevel.creatures.length)];

        const embed = new EmbedBuilder()
            .setTitle(`You Dived Underwater! 🌊`)
            .setDescription(`You dove **${depth} meters** and encountered ${creature}!`)
            .setColor('#008080') // Teal
            .setTimestamp()
            .setFooter({ text: 'Animal Sim: Underwater' });

        await interaction.reply({ embeds: [embed] });
    },
};
