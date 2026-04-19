module.exports = {
    name: 'tableflip',
    description: 'Flip a table.',
    aliases: ['fliptable', 'flip'],
    cooldown: 3,
    async execute(client, message, args) {
        await message.delete().catch(() => {});
        await message.channel.send('(╯°□°）╯︵ ┻━┻');
    }
};