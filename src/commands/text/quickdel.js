module.exports = {
    name: 'quickdel',
    description: 'Send a message then instantly delete it.',
    aliases: ['del', 'senddelete', 'qd'],
    cooldown: 3,
    async execute(client, message, args) {
        await message.delete().catch(() => {});
        const text = args.join(' ');
        if (!text) return;
        const m = await message.channel.send(text);
        await new Promise(r => setTimeout(r, 500));
        await m.delete().catch(() => {});
    }
};