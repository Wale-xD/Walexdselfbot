module.exports = {
    name: 'shrug',
    description: 'Send a shrug emoticon.',
    aliases: [],
    cooldown: 3,
    async execute(client, message, args) {
        await message.delete().catch(() => {});
        await message.channel.send('¯\\_(ツ)_/¯');
    }
};