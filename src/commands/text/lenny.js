module.exports = {
    name: 'lenny',
    description: 'Send the Lenny face.',
    aliases: ['lennyface'],
    cooldown: 3,
    async execute(client, message, args) {
        await message.delete().catch(() => {});
        await message.channel.send('( ͡° ͜ʖ ͡°)');
    }
};