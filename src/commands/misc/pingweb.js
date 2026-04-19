const https = require('https');
const http = require('http');
module.exports = {
    name: 'pingweb',
    description: 'Check if a website is up.',
    aliases: ['checkweb', 'websitecheck', 'isup'],
    cooldown: 5,
    async execute(client, message, args) {
        await message.delete().catch(() => {});
        const url = args[0];
        if (!url) return message.channel.send('Usage: `pingweb <url>`').then(m => setTimeout(() => m.delete().catch(() => {}), 4000));
        const lib = url.startsWith('https') ? https : http;
        const start = Date.now();
        lib.get(url, res => {
            const ms = Date.now() - start;
            const emoji = res.statusCode < 400 ? '✅' : '⚠️';
            message.channel.send(`${emoji} **${url}** responded with **${res.statusCode}** in **${ms}ms**`);
        }).on('error', () => {
            message.channel.send(`❌ **${url}** is down or unreachable.`);
        });
    }
};