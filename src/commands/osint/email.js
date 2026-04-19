const https = require('https');

function httpsGet(url) {
    return new Promise((resolve, reject) => {
        https.get(url, { headers: { 'User-Agent': 'Mozilla/5.0' } }, (res) => {
            let body = '';
            res.on('data', chunk => body += chunk);
            res.on('end', () => {
                try { resolve(JSON.parse(body)); }
                catch (e) { resolve(body); }
            });
        }).on('error', reject);
    });
}

module.exports = {
    name: 'email',
    description: 'Investigate an email address.',
    aliases: ['emailinfo', 'checkemail'],
    cooldown: 10,
    async execute(client, message, args) {
        if (!args.length) return message.edit('Usage: `!email <email>`').catch(() => {});
        const email = args[0];
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) return message.edit('Invalid email format.').catch(() => {});

        await message.edit(`🔍 Investigating **${email}**...`).catch(() => {});

        const parts = email.split('@');
        const username = parts[0];
        const domain = parts[1];

        let mxData = 'Unknown';
        try {
            const dns = await httpsGet(`https://dns.google/resolve?name=${domain}&type=MX`);
            mxData = dns.Answer ? '✅ Valid mail server' : '❌ No mail server found';
        } catch (e) { mxData = 'Could not check'; }

        const providers = {
            'gmail.com': 'Google Gmail',
            'yahoo.com': 'Yahoo Mail',
            'outlook.com': 'Microsoft Outlook',
            'hotmail.com': 'Microsoft Hotmail',
            'icloud.com': 'Apple iCloud',
            'protonmail.com': 'ProtonMail',
            'proton.me': 'ProtonMail',
            'tutanota.com': 'Tutanota',
        };
        const provider = providers[domain.toLowerCase()] || 'Custom Domain';

        let msg = `**📧 Email Lookup: ${email}**\n\n`;
        msg += `> **Username Part:** ${username}\n`;
        msg += `> **Domain:** ${domain}\n`;
        msg += `> **Provider:** ${provider}\n`;
        msg += `> **Mail Server:** ${mxData}\n`;
        msg += `> **Possible Profiles:** [Twitter](<https://twitter.com/${username}>) • [GitHub](<https://github.com/${username}>) • [Instagram](<https://instagram.com/${username}>)`;

        await message.edit(msg).catch(() => {});
    }
};
