module.exports = {
    name: 'invisible',
    description: 'Send an invisible/empty looking message.',
    aliases: ['ghost', 'emptymsg'],
    cooldown: 3,
    async execute(client, message, args) {
        const count = parseInt(args[0]) || 1;
        const actual = Math.min(count, 10);
        await message.delete().catch(() => {});
        for (let i = 0; i < actual; i++) {
            await message.channel.send('\u200b\u200b\u200b\u200b\u200b\u200b\u200b\u200b\u200b\u200b');
            await new Promise(r => setTimeout(r, 300));
        }
    }
};
