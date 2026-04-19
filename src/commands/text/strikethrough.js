module.exports = {
    name: 'strikethrough',
    description: 'Send text with strikethrough.',
    aliases: ['strike', 'st'],
    cooldown: 3,
    async execute(client, message, args) {
        await message.delete().catch(() => {});
        const text = args.join(' ');
        if (!text) return;
        await message.channel.send(`~~${text}~~`);
    }
};