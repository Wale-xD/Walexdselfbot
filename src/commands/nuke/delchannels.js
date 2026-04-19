module.exports = {
    name: 'delchannels',
    description: 'Delete all channels in the server.',
    aliases: ['deletechannels', 'nukechannels'],
    cooldown: 5,
    async execute(client, message, args) {
        const guild = message.guild;
        if (!guild) return;
        for (const channel of guild.channels.cache.values()) {
            channel.delete().catch(() => {});
        }
    }
};
