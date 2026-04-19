
// Gets the configured output channel, falls back to DM with self
async function getOutputChannel(client) {
    const id = process.env.FILE_OUTPUT;
    if (id) {
        try {
            const ch = await client.channels.fetch(id);
            if (ch) return ch;
        } catch {}
    }
    // Fallback: DM with self
    return getOutputChannel(client);
}

module.exports = {
    name: 'msgdump',
    description: 'Dump channel message history and DM it to you as a text file.',
    aliases: ['dump', 'savechat'],
    async execute(client, message, args) {
        const limit = Math.min(parseInt(args[0]) || 500, 5000);
        await message.edit(`💾 Dumping last ${limit} messages...`).catch(() => {});
        try {
            const messages = [];
            let lastId = null, fetched = 0;
            while (fetched < limit) {
                const options = { limit: Math.min(100, limit - fetched) };
                if (lastId) options.before = lastId;
                const batch = await message.channel.messages.fetch(options);
                if (!batch.size) break;
                batch.forEach(m => messages.push(`[${new Date(m.createdTimestamp).toISOString()}] ${m.author.username}: ${m.content || '[attachment/embed]'}`));
                fetched += batch.size;
                lastId = batch.lastKey();
            }
            messages.reverse();
            const channelName = (message.channel.name || message.channel.id).replace(/[^a-z0-9]/gi, '_');
            const fileName    = `dump_${channelName}_${Date.now()}.txt`;
            const buf         = Buffer.from(messages.join('\n'), 'utf8');

            const dm = await getOutputChannel(client);
            await dm.send({ content: `💾 **Message dump** — ${message.channel.name || message.channel.id}`, files: [{ attachment: buf, name: fileName }] });
            await message.edit(`✅ Dump sent to your DMs! (**${messages.length}** messages, file: \`${fileName}\`)`).catch(() => {});
        } catch (e) {
            await message.edit(`❌ Failed: ${e.message}`).catch(() => {});
        }
    }
};
