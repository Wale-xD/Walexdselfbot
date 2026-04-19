module.exports = {
    name: 'spoiler',
    description: 'Send text as a spoiler/censor.',
    aliases: ['censor', 'hide'],
    cooldown: 3,
    async execute(client, message, args) {
        await message.delete().catch(() => {});
        const text = args.join(' ');
        if (!text) return;
        await message.channel.send(`||${text}||`);
    }
};