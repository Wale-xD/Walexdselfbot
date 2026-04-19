module.exports = {
    name: 'blockquote',
    description: 'Send text as a block quote.',
    aliases: ['bquote', 'bq'],
    cooldown: 3,
    async execute(client, message, args) {
        await message.delete().catch(() => {});
        const text = args.join(' ');
        if (!text) return;
        await message.channel.send(`> ${text}`);
    }
};