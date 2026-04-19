module.exports = {
    name: 'clearsnipehistory',
    description: 'Clears snipe history for this channel.',
    aliases: ['clearhistory', 'csh'],
    cooldown: 3,
    async execute(client, message, args) {
        await message.delete().catch(() => {});
        if (!client.snipeHistory) client.snipeHistory = {};
        client.snipeHistory[message.channel.id] = [];
        await message.channel.send('🗑️ Snipe history cleared.').then(m => setTimeout(() => m.delete().catch(() => {}), 3000));
    }
};
