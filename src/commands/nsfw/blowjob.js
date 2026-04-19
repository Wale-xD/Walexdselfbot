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
    name: 'blowjob',
    description: 'Fetch a random blowjob image.',
    aliases: [],
    async execute(client, message, args) {
        await message.delete().catch(() => {});
        try {
            const res = await new Promise((resolve, reject) => {
                https.get('https://nekobot.xyz/api/image?type=blowjob', r => {
                    let d = ''; r.on('data', c => d += c);
                    r.on('end', () => { try { resolve(JSON.parse(d)); } catch { reject(new Error('parse')); } });
                }).on('error', reject);
            });
            if (!res.success || !res.message) throw new Error('no image');
            const buf = await fetchBuffer(res.message);
            await message.channel.send({ files: [{ attachment: buf, name: 'blowjob.gif' }] });
        } catch {
            await message.channel.send('❌ Failed to fetch image.').then(m => setTimeout(() => m.delete().catch(() => {}), 4000));
        }
    }
};
