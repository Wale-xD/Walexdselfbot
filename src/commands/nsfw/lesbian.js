module.exports = {
    name: 'lesbian',
    description: 'Send a lesbian GIF.',
    aliases: [],
    async execute(client, message, args) {
        await message.delete().catch(() => {});
        await message.channel.send('https://tenor.com/view/lesbian-kissing-lesbians-girls-kissing-kiss-girl-smooching-lesbians-gif-7857077274454131314');
    }
};
