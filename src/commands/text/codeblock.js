module.exports = {
    name: 'codeblock',
    description: 'Send text as an inline code block.',
    aliases: ['code', 'cb'],
    cooldown: 3,
    async execute(client, message, args) {
        await message.delete().catch(() => {});
        const text = args.join(' ');
        if (!text) return;
        await message.channel.send('`' + text + '`');
    }
};