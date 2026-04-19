module.exports = {
    name: 'italicize',
    description: 'Send text in italics.',
    aliases: ['italic', 'italics'],
    cooldown: 3,
    async execute(client, message, args) {
        await message.delete().catch(() => {});
        const text = args.join(' ');
        if (!text) return;
        await message.channel.send(`*${text}*`);
    }
};