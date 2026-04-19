module.exports = {
    name: 'snipe',
    description: 'Shows the last deleted message in this channel.',
    aliases: ['s'],
    cooldown: 3,
    async execute(client, message, args) {
        await message.delete().catch(() => {});
        if (!client.snipedMessages) client.snipedMessages = {};
        const snipe = client.snipedMessages[message.channel.id];
        if (!snipe) {
            return message.channel.send('❌ No deleted message to snipe!').then(m => setTimeout(() => m.delete().catch(() => {}), 4000));
        }
        await message.channel.send(`🔍 **${snipe.author}**: ${snipe.content}${snipe.attachment ? `\n📎 ${snipe.attachment}` : ''}`);
    }
};
