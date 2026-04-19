const https = require('https');
module.exports = {
    name: 'quote',
    description: 'Get a random inspirational quote.',
    aliases: ['randomquote', 'inspire'],
    async execute(client, message, args) {
        try {
            const data = await new Promise((resolve, reject) => {
                https.get('https://zenquotes.io/api/random', {
                    headers: { 'User-Agent': 'Mozilla/5.0' }
                }, r => {
                    let d = ''; r.on('data', c => d += c);
                    r.on('end', () => { try { resolve(JSON.parse(d)); } catch { reject(new Error('parse')); } });
                }).on('error', reject);
            });
            const q = data[0];
            if (!q?.q) throw new Error('no data');
            await message.edit(`_"${q.q}"_\n\n**— ${q.a}**`).catch(() => {});
        } catch (e) {
            await message.edit('❌ Failed to fetch a quote. Try again.').catch(() => {});
        }
    }
};
