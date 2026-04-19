module.exports = {
    name: 'snipehistory',
    description: 'Shows history of deleted messages in this channel.',
    aliases: ['history', 'sh'],
    cooldown: 3,
    async execute(client, message, args) {
        await message.delete().catch(() => {});
        if (!client.snipeHistory) client.snipeHistory = {};
        const hist = client.snipeHistory[message.channel.id];
        if (!hist || hist.length === 0) {
            return message.channel.send('❌ Snipe history is empty!').then(m => setTimeout(() => m.delete().catch(() => {}), 4000));
        }
        const lines = hist.slice(-15).map((s, i) => `**${i + 1}.** ${s.author}: ${s.content}`).join('\n');
        const _full = `📜 **Snipe History:**\n${lines}`;
        const _chunks = _full.match(/[\s\S]{1,1900}/g) || [_full];
        for (const _chunk of _chunks) {
            await message.channel.send(_chunk).catch(() => {});
        }
    }
};
