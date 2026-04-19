const https = require('https');
module.exports = {
    name: 'hastebin',
    description: 'Post text to hst.sh and return the link.',
    aliases: ['haste', 'paste'],
    async execute(client, message, args) {
        await message.delete().catch(() => {});
        const text = args.join(' ');
        if (!text) return message.channel.send('Usage: `hastebin <text>`').then(m => setTimeout(() => m.delete().catch(() => {}), 4000));
        const buf = Buffer.from(text, 'utf8');
        const req = https.request({
            hostname: 'hst.sh', path: '/documents', method: 'POST',
            headers: { 'Content-Type': 'text/plain', 'Content-Length': buf.length }
        }, res => {
            let d = ''; res.on('data', c => d += c);
            res.on('end', () => {
                try {
                    const { key } = JSON.parse(d);
                    message.channel.send(`📋 https://hst.sh/${key}`);
                } catch {
                    message.channel.send('❌ Upload failed.').then(m => setTimeout(() => m.delete().catch(() => {}), 4000));
                }
            });
        });
        req.on('error', () => message.channel.send('❌ Network error.').then(m => setTimeout(() => m.delete().catch(() => {}), 4000)));
        req.write(buf); req.end();
    }
};
