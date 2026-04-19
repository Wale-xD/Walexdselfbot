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

async function nekobot(q) {
    return new Promise((resolve, reject) => {
        https.get(`https://nekobot.xyz/api/imagegen?${q}`, r => {
            let d = ''; r.on('data', c => d += c);
            r.on('end', () => { try { resolve(JSON.parse(d)); } catch { reject(new Error('parse')); } });
        }).on('error', reject);
    });
}

module.exports = {
    name: 'blurpify', description: "Blurpify a user's avatar to Discord blurple.", aliases: ['blurp'],
    async execute(client, message, args) {
        await message.delete().catch(() => {});
        try {
            const av = getAv(message, args);
            const res = await nekobot(`type=blurpify&image=${encodeURIComponent(av)}`);
            if (!res.message) throw new Error('no url');
            const buf = await fetchBuffer(res.message);
            await message.channel.send({ files: [{ attachment: buf, name: 'blurpify.png' }] });
        } catch (e) { message.channel.send('❌ Failed.').then(m => setTimeout(() => m.delete().catch(() => {}), 4000)); }
    }
};
