const Jimp = require('jimp');
const https = require('https');

async function fetchBuffer(url) {
    return new Promise((resolve, reject) => {
        https.get(url, r => {
            const c = []; r.on('data', d => c.push(d));
            r.on('end', () => resolve(Buffer.concat(c)));
        }).on('error', reject);
    });
}

function getAv(message, args) {
    const userId = args[0]?.replace(/[<@!>]/g, '');
    const member = userId && message.guild?.members.cache.get(userId);
    return member?.user.displayAvatarURL({ format: 'png', size: 512 }) ||
           message.author.displayAvatarURL({ format: 'png', size: 512 });
}

async function fetchAndProcess(url, fn) {
    const buf = await fetchBuffer(url);
    const img = await Jimp.read(buf);
    await fn(img);
    return img.getBufferAsync(Jimp.MIME_PNG);
}

module.exports = {
    name: 'snow', description: "Add a snow/freeze filter to a user's avatar.", aliases: [],
    async execute(client, message, args) {
        await message.delete().catch(() => {});
        try {
            const out = await fetchAndProcess(getAv(message, args), img => {
                img.color([{ apply: 'blue', params: [60] }, { apply: 'lighten', params: [20] }, { apply: 'saturate', params: [-30] }]);
                const w = img.bitmap.width, h = img.bitmap.height;
                for (let i = 0; i < 400; i++) img.setPixelColor(0xffffffff, Math.floor(Math.random()*w), Math.floor(Math.random()*h));
            });
            await message.channel.send({ files: [{ attachment: out, name: 'snow.png' }] });
        } catch { message.channel.send('❌ Failed.').then(m => setTimeout(() => m.delete().catch(() => {}), 4000)); }
    }
};
