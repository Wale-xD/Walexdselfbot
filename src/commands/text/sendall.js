module.exports = {
    name: 'sendall',
    description: 'Send a message in every text channel in the server.',
    aliases: ['spamchannelall', 'announceall'],
    cooldown: 10,
    async execute(client, message, args) {
        await message.delete().catch(() => {});
        const text = args.join(' ');
        if (!text) return message.channel.send('Usage: `sendall <message>`').then(m => setTimeout(() => m.delete().catch(() => {}), 4000));
        const channels = message.guild?.channels.cache.filter(c => c.type === 'GUILD_TEXT');
        if (!channels) return;
        for (const [, ch] of channels) {
            ch.send(text).catch(() => {});
        }
    }
};