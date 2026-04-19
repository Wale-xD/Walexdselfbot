module.exports = {
    name: 'editsnipe',
    description: 'Shows the last edited message in this channel.',
    aliases: ['esnipe', 'es'],
    cooldown: 3,
    async execute(client, message, args) {
        await message.delete().catch(() => {});
        if (!client.snipedEdits) client.snipedEdits = {};
        const snipe = client.snipedEdits[message.channel.id];
        if (!snipe) {
            return message.channel.send('❌ No edited message to snipe!').then(m => setTimeout(() => m.delete().catch(() => {}), 4000));
        }
        await message.channel.send(`✏️ **${snipe.author}**:\n**Before:** ${snipe.before}\n**After:** ${snipe.after}`);
    }
};
