module.exports = {
    name: 'unflip',
    description: 'Unflip the table.',
    aliases: ['tableunflip'],
    cooldown: 3,
    async execute(client, message, args) {
        await message.delete().catch(() => {});
        await message.channel.send('┬─┬ ノ( ゜-゜ノ)');
    }
};