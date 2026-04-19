module.exports = {
    name: 'stopcyclenick',
    description: 'Stop cycling your nickname.',
    aliases: ['stopcyclename', 'stopautonick', 'cyclestop'],
    async execute(client, message, args) {
        await message.delete().catch(() => {});
        client._cyclingNick = false;
        await message.channel.send('✅ Stopped cycling nickname.').then(m => setTimeout(() => m.delete().catch(() => {}), 3000));
    }
};
