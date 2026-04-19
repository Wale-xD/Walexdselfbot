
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
    name: 'scrape',
    description: 'Scrape all member IDs and usernames, DM you the file.',
    aliases: ['scrapeserver', 'members'],
    async execute(client, message, args) {
        if (!message.guild) return message.edit('This command only works in a server.').catch(() => {});
        await message.edit(`🔍 Scraping members from **${message.guild.name}**...`).catch(() => {});
        try {
            const members = await message.guild.members.fetch();
            const lines = [], bots = [], humans = [];
            members.forEach(m => {
                const e = `${m.user.username} | ${m.user.id} | ${m.user.bot ? 'BOT' : 'HUMAN'} | Joined: ${m.joinedAt?.toDateString() || 'Unknown'}`;
                lines.push(e);
                (m.user.bot ? bots : humans).push(e);
            });
            const content = [
                `=== Server Scrape: ${message.guild.name} ===`,
                `Date: ${new Date().toDateString()}`,
                `Total: ${lines.length} | Humans: ${humans.length} | Bots: ${bots.length}`,
                '', ...lines
            ].join('\n');
            const fileName = `scrape_${message.guild.name.replace(/[^a-z0-9]/gi, '_')}_${Date.now()}.txt`;
            const buf      = Buffer.from(content, 'utf8');

            const dm = await getOutputChannel(client);
            await dm.send({ content: `🔍 **Member scrape** — ${message.guild.name}`, files: [{ attachment: buf, name: fileName }] });

            await message.edit(
                `**✅ Scraped ${message.guild.name}**\n\n` +
                `> **Total:** ${lines.length} | **Humans:** ${humans.length} | **Bots:** ${bots.length}\n` +
                `> File sent to your **DMs** as \`${fileName}\`\n\n` +
                `**Sample (first 5 humans):**\n` +
                humans.slice(0, 5).map(l => `> ${l}`).join('\n')
            ).catch(() => {});
        } catch (e) {
            await message.edit(`❌ Failed: ${e.message}`).catch(() => {});
        }
    }
};
