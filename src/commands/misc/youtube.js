const https = require('https');
module.exports = {
    name: 'youtube',
    description: 'Search YouTube and return the first result.',
    aliases: ['yt', 'ytsearch'],
    cooldown: 5,
    async execute(client, message, args) {
        await message.delete().catch(() => {});
        const query = args.join(' ');
        if (!query) return message.channel.send('Usage: `youtube <search>`').then(m => setTimeout(() => m.delete().catch(() => {}), 4000));
        try {
            const html = await new Promise((resolve, reject) => {
                https.get(`https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`, r => {
                    let d = ''; r.on('data', c => d += c); r.on('end', () => resolve(d));
                }).on('error', reject);
            });
            const match = html.match(/\/watch\?v=([a-zA-Z0-9_-]{11})/);
            if (!match) return message.channel.send('❌ No results found.').then(m => setTimeout(() => m.delete().catch(() => {}), 4000));
            await message.channel.send(`🎥 https://www.youtube.com/watch?v=${match[1]}`);
        } catch {
            await message.channel.send('❌ Search failed.').then(m => setTimeout(() => m.delete().catch(() => {}), 4000));
        }
    }
};