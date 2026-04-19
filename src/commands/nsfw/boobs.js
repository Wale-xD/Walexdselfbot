module.exports = {
    name: 'boobs',
    description: 'Send a boobs GIF.',
    aliases: ['tits'],
    async execute(client, message, args) {
        await message.delete().catch(() => {});
        await message.channel.send('https://tenor.com/view/megan-fox-bounce-boobs-tits-hot-gif-18306593');
    }
};
