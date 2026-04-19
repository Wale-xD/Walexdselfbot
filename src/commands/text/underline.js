module.exports = {
    name: 'underline',
    description: 'Send underlined text.',
    aliases: ['ul'],
    cooldown: 3,
    async execute(client, message, args) {
        await message.delete().catch(() => {});
        const text = args.join(' ');
        if (!text) return;
        await message.channel.send(`__${text}__`);
    }
};