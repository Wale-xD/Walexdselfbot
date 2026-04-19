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
    name: 'jpegify', description: "Over-compress an avatar to JPEG hell.", aliases: ['jpeg'],
    async execute(client, message, args) {
        await message.delete().catch(() => {});
        try {
            const buf = await fetchBuffer(getAv(message, args));
            const img = await Jimp.read(buf);
            img.quality(1);
            const out = await img.getBufferAsync(Jimp.MIME_JPEG);
            await message.channel.send({ files: [{ attachment: out, name: 'jpegify.jpg' }] });
        } catch { message.channel.send('❌ Failed.').then(m => setTimeout(() => m.delete().catch(() => {}), 4000)); }
    }
};
