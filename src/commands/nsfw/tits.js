module.exports = {
    name: 'tits',
    description: 'Send a tits GIF.',
    aliases: [],
    async execute(client, message, args) {
        await message.delete().catch(() => {});
        await message.channel.send('https://tenor.com/view/abigail-ratchford-long20014-gif-18657558');
    }
};
