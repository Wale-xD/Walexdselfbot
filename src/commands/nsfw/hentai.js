const https = require('https');
async function fetchBuffer(url) {
    return new Promise((resolve, reject) => {
        https.get(url, r => {
            const c = []; r.on('data', d => c.push(d));
            r.on('end', () => resolve(Buffer.concat(c)));
        }).on('error', reject);
    });
}
module.exports = {
    name: 'hentai',
    description: 'Send a random hentai GIF.',
    aliases: [],
    async execute(client, message, args) {
        await message.delete().catch(() => {});
        try {
            const res = await new Promise((resolve, reject) => {
                https.get('https://api.waifu.pics/nsfw/waifu', r => {
                    let d = ''; r.on('data', c => d += c);
                    r.on('end', () => { try { resolve(JSON.parse(d)); } catch { reject(new Error('parse')); } });
                }).on('error', reject);
            });
            if (!res.url) throw new Error('no url');
            const buf = await fetchBuffer(res.url);
            await message.channel.send({ files: [{ attachment: buf, name: 'hentai.gif' }] });
        } catch {
            await message.channel.send('❌ Failed.').then(m => setTimeout(() => m.delete().catch(() => {}), 4000));
        }
    }
};
