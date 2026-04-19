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
    name: 'whois',
    description: 'Full WHOIS lookup for a domain.',
    aliases: ['domaininfo'],
    cooldown: 10,
    async execute(client, message, args) {
        if (!args.length) return message.edit('Usage: `!whois <domain>`').catch(() => {});
        const domain = args[0].replace(/https?:\/\//, '').replace(/\/.*/, '');
        await message.edit(`🔍 Looking up **${domain}**...`).catch(() => {});

        try {
            const [aRes, mxRes, nsRes] = await Promise.all([
                httpsGet(`https://dns.google/resolve?name=${domain}&type=A`),
                httpsGet(`https://dns.google/resolve?name=${domain}&type=MX`),
                httpsGet(`https://dns.google/resolve?name=${domain}&type=NS`),
            ]);

            const aRecords = aRes.Answer ? aRes.Answer.map(r => r.data).join(', ') : 'None';
            const mxRecords = mxRes.Answer ? mxRes.Answer.map(r => r.data).join('\n> ') : 'None';
            const nsRecords = nsRes.Answer ? nsRes.Answer.map(r => r.data).slice(0, 4).join(', ') : 'None';

            let ipInfo = '';
            if (aRes.Answer && aRes.Answer[0]) {
                try {
                    const ip = await httpsGet(`https://ip-api.com/json/${aRes.Answer[0].data}?fields=country,city,isp`);
                    ipInfo = `${ip.country}, ${ip.city} — ${ip.isp}`;
                } catch (e) {}
            }

            let msg = `**🌐 Domain Lookup: ${domain}**\n\n`;
            msg += `> **A Records (IP):** ${aRecords}\n`;
            msg += `> **Server Location:** ${ipInfo || 'N/A'}\n`;
            msg += `> **MX Records:**\n> ${mxRecords}\n`;
            msg += `> **Nameservers:** ${nsRecords}\n`;
            msg += `> **Website:** https://${domain}`;

            await message.edit(msg).catch(() => {});
        } catch (e) {
            await message.edit(`Failed to lookup domain **${domain}**.`).catch(() => {});
        }
    }
};
