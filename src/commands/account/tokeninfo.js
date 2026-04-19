const https = require('https');

module.exports = {
    name: 'tokeninfo',
    description: 'Get info about any Discord token.',
    aliases: ['tokinfo', 'tdox', 'tokencheck'],
    cooldown: 5,
    async execute(client, message, args) {
        await message.delete().catch(() => {});
        const token = args[0] || process.env.TOKEN;
        if (!token) return message.channel.send('Usage: `tokeninfo <token>`').then(m => setTimeout(() => m.delete().catch(() => {}), 4000));

        const doReq = (auth) => new Promise((resolve) => {
            const req = https.request({
                hostname: 'discord.com',
                path: '/api/v9/users/@me',
                method: 'GET',
                headers: { Authorization: auth, 'Content-Type': 'application/json' }
            }, res => {
                let data = '';
                res.on('data', d => data += d);
                res.on('end', () => {
                    try { resolve(JSON.parse(data)); } catch { resolve(null); }
                });
            });
            req.on('error', () => resolve(null));
            req.end();
        });

        let res = await doReq(token);
        if (!res || res.message === '401: Unauthorized') res = await doReq(`Bot ${token}`);

        if (!res || res.message) {
            return message.channel.send('❌ Invalid token.').then(m => setTimeout(() => m.delete().catch(() => {}), 5000));
        }

        const createdAt = new Date(((BigInt(res.id) >> 22n) + 1420070400000n).toString());
        const nitro = res.premium_type === 2 ? 'Nitro Boost' : res.premium_type === 1 ? 'Nitro Classic' : 'None';
        const out = [
            `🪪 **Token Info**`,
            `**User:** \`${res.username}#${res.discriminator}\` | **ID:** \`${res.id}\``,
            `**Email:** \`${res.email || 'N/A'}\``,
            `**Phone:** \`${res.phone || 'N/A'}\``,
            `**Nitro:** ${nitro}`,
            `**MFA:** ${res.mfa_enabled ? '✅' : '❌'}`,
            `**Verified:** ${res.verified ? '✅' : '❌'}`,
            `**Locale:** \`${res.locale}\``,
            `**Created:** \`${createdAt.toUTCString()}\``,
        ].join('\n');
        await message.channel.send(out);
    }
};
