module.exports = {
    name: 'stopcopycat',
    description: 'Stop copying a user.',
    aliases: ['stopcopy', 'stopcopyuser'],
    cooldown: 3,
    async execute(client, message, args) {
        await message.delete().catch(() => {});
        client.copycatUser = null;
        await message.channel.send('✅ Stopped copying.').then(m => setTimeout(() => m.delete().catch(() => {}), 3000));
    }
};