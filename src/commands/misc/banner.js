module.exports = {
    name: 'banner',
    description: 'Show the server banner.',
    aliases: ['serverbanner', 'guildbanner'],
    cooldown: 3,
    async execute(client, message, args) {
        await message.delete().catch(() => {});
        const guild = message.guild;
        if (!guild) return;
        const bannerUrl = guild.bannerURL({ size: 4096 });
        if (!bannerUrl) return message.channel.send('❌ This server has no banner.').then(m => setTimeout(() => m.delete().catch(() => {}), 4000));
        await message.channel.send(`🖼️ **${guild.name}** Banner:\n${bannerUrl}`);
    }
};