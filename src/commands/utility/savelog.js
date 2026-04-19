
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
    name: 'savelog',
    description: 'Fetch recent messages and DM them to you as a text file.',
    aliases: ['log'],
    async execute(client, message, args) {
        const limit = Math.min(parseInt(args[0]) || 100, 1000);
        await message.edit(`📦 Fetching last ${limit} messages...`).catch(() => {});
        try {
            const msgs = await message.channel.messages.fetch({ limit });
            const lines = Array.from(msgs.values()).reverse().map(m => {
                const t = new Date(m.createdTimestamp).toLocaleString();
                return `[${t}] ${m.author.tag}:\n${m.content || '[attachment/embed]'}\n`;
            });
            const guildName   = message.guild?.name.replace(/[^a-z0-9]/gi, '_') || 'DM';
            const channelName = message.channel.name?.replace(/[^a-z0-9]/gi, '_') || 'channel';
            const ts          = new Date().toISOString().replace(/:/g, '-').slice(0, 19);
            const fileName    = `log_${guildName}_${channelName}_${ts}.txt`;
            const content     = `Log of #${message.channel.name} in ${guildName} — ${new Date().toLocaleString()}\nMessages: ${lines.length}\n\n${'─'.repeat(50)}\n\n` + lines.join('\n');
            const buf         = Buffer.from(content, 'utf8');

            const dm = await getOutputChannel(client);
            await dm.send({ content: `📋 **Chat log** — ${message.channel.name}`, files: [{ attachment: buf, name: fileName }] });
            await message.edit(`✅ Log sent to your DMs! (**${lines.length}** messages, file: \`${fileName}\`)`).catch(() => {});
        } catch (e) {
            await message.edit(`❌ Failed to save log: ${e.message}`).catch(() => {});
        }
    }
};
