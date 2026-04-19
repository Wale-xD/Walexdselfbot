const https = require('https');

function httpsGet(url) {
    return new Promise((resolve, reject) => {
        https.get(url, { headers: { 'User-Agent': 'Mozilla/5.0' } }, (res) => {
            let body = '';
            res.on('data', chunk => body += chunk);
            res.on('end', () => {
                try { resolve(JSON.parse(body)); }
                catch (e) { resolve({}); }
            });
        }).on('error', reject);
    });
}

module.exports = {
    name: 'breach',
    description: 'Check if an email was in a data breach. (10 free/day)',
    aliases: ['breachcheck', 'leaked'],
    cooldown: 15,
    async execute(client, message, args) {
        if (!args.length) return message.edit('Usage: `!breach <email>`').catch(() => {});
        const email = args[0];
        await message.edit(`🔍 Checking **${email}** for breaches...`).catch(() => {});

        try {
            const data = await httpsGet(`https://leakcheck.io/api/public?key=FREE&check=${encodeURIComponent(email)}`);

            if (!data.success && data.error && data.error.toLowerCase().includes('not found')) {
                return message.edit(`**🔍 Breach Check: ${email}**\n\n✅ Good news! This email was **not found** in any known data breaches.\n\n*Source: LeakCheck.io*`).catch(() => {});
            }

            if (!data.success) {
                return message.edit(`❌ Error: ${data.error || 'You may have hit the 10/day free limit. Try again tomorrow.'}`).catch(() => {});
            }

            const sources = data.sources || [];
            const fields = data.fields || [];

            let msg = `**🔍 Breach Check: ${email}**\n\n`;
            msg += `⚠️ Found in **${sources.length}** data breach${sources.length === 1 ? '' : 'es'}\n\n`;
            msg += `**📋 Sources:**\n${sources.slice(0, 15).map(s => `> • ${s}`).join('\n')}\n\n`;
            msg += `**🗂️ Exposed Data:** ${fields.join(', ') || 'Unknown'}\n\n`;
            msg += `*Change your passwords immediately!*`;

            await message.edit(msg).catch(() => {});
        } catch (e) {
            await message.edit('Failed to check breaches. Try again.').catch(() => {});
        }
    }
};
