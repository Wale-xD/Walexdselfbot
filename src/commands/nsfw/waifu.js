const https = require('https');
module.exports = {
    name: 'waifu',
    description: 'Fetch a random waifu image.',
    aliases: [],
    cooldown: 5,
    async execute(client, message, args) {
        await message.delete().catch(() => {});
        try {
            const res = await new Promise((resolve, reject) => {
                https.get('https://nekos.life/api/v2/img/waifu', r => {
                    let d = ''; r.on('data', c => d += c);
                    r.on('end', () => { try { resolve(JSON.parse(d)); } catch { reject(); } });
                }).on('error', reject);
            });
            const imgBuf = await new Promise((resolve, reject) => {
                https.get(res.url, r => {
                    const chunks = [];
                    r.on('data', c => chunks.push(c));
                    r.on('end', () => resolve(Buffer.concat(chunks)));
                }).on('error', reject);
            });
            await message.channel.send({ files: [{ attachment: imgBuf, name: 'waifu.gif' }] });
        } catch (e) {
            await message.channel.send('❌ Failed to fetch image.').then(m => setTimeout(() => m.delete().catch(() => {}), 4000));
        }
    }
};
