module.exports = {
    name: 'everyone',
    description: 'Send a fake @everyone that looks real but does not ping.',
    aliases: ['fakeeveryone', 'fakeall'],
    async execute(client, message, args) {
        await message.delete().catch(() => {});
        await message.channel.send('@\u200beveryone');
    }
};
