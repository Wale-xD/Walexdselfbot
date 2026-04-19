const https = require('https');

async function fetchBuffer(url, redirects = 0) {
    return new Promise((resolve, reject) => {
        if (redirects > 5) return reject(new Error('too many redirects'));
        const lib = url.startsWith('https') ? require('https') : require('http');
        lib.get(url, { headers: { 'User-Agent': 'Mozilla/5.0' } }, r => {
            if ([301, 302, 303, 307, 308].includes(r.statusCode) && r.headers.location) {
                return fetchBuffer(r.headers.location, redirects + 1).then(resolve).catch(reject);
            }
            const c = []; r.on('data', d => c.push(d));
            r.on('end', () => resolve(Buffer.concat(c)));
        }).on('error', reject);
    });
}

module.exports = {
    name: 'tweet',
    description: 'Generate a fake tweet image. Usage: tweet <username> <message>',
    aliases: ['faketweet'],
    async execute(client, message, args) {
        await message.delete().catch(() => {});
        const username = args[0];
        const text = args.slice(1).join(' ');
        if (!username || !text) return message.channel.send('Usage: `tweet <username> <message>`').then(m => setTimeout(() => m.delete().catch(() => {}), 4000));
        try {
            const buf = await fetchBuffer(`https://api.popcat.xyz/tweet?username=${encodeURIComponent(username)}&text=${encodeURIComponent(text)}&displayname=${encodeURIComponent(username)}`);
            if (buf.length < 500) throw new Error('bad response');
            await message.channel.send({ files: [{ attachment: buf, name: 'tweet.png' }] });
        } catch {
            // fallback: some-random-api
            try {
                const av = message.author.displayAvatarURL({ format: 'png', size: 128 });
                const buf2 = await fetchBuffer(`https://some-random-api.com/canvas/misc/tweet?avatar=${encodeURIComponent(av)}&displayname=${encodeURIComponent(username)}&username=${encodeURIComponent(username)}&comment=${encodeURIComponent(text)}`);
                if (buf2.length < 500) throw new Error('bad');
                await message.channel.send({ files: [{ attachment: buf2, name: 'tweet.png' }] });
            } catch {
                await message.channel.send('❌ Failed to generate tweet image.').then(m => setTimeout(() => m.delete().catch(() => {}), 4000));
            }
        }
    }
};
