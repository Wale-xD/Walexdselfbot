const https = require('https');
module.exports = {
    name: 'geoip',
    description: 'Look up the geographic location of an IP address.',
    aliases: ['iplocation', 'geolocate', 'ip2loc'],
    async execute(client, message, args) {
        await message.delete().catch(() => {});
        const ip = args[0];
        if (!ip) return message.channel.send('Usage: `geoip <ip_address>`').then(m => setTimeout(() => m.delete().catch(() => {}), 4000));
        try {
            const geo = await new Promise((resolve, reject) => {
                https.get(`https://ipapi.co/${ip}/json/`, {
                    headers: { 'User-Agent': 'Mozilla/5.0' }
                }, r => {
                    let d = ''; r.on('data', c => d += c);
                    r.on('end', () => { try { resolve(JSON.parse(d)); } catch { reject(new Error('parse')); } });
                }).on('error', reject);
            });
            if (geo.error) return message.channel.send(`❌ ${geo.reason || 'Invalid IP address.'}`).then(m => setTimeout(() => m.delete().catch(() => {}), 4000));
            await message.channel.send(
                `🌍 **GeoIP: \`${ip}\`**\n` +
                `> **Country:** ${geo.country_name || 'Unknown'} (${geo.country_code || '?'})\n` +
                `> **Region:** ${geo.region || 'Unknown'}\n` +
                `> **City:** ${geo.city || 'Unknown'}\n` +
                `> **ISP:** ${geo.org || 'Unknown'}\n` +
                `> **Timezone:** ${geo.timezone || 'Unknown'}\n` +
                `> **Lat/Lon:** ${geo.latitude}, ${geo.longitude}`
            );
        } catch (e) {
            await message.channel.send('❌ Failed to fetch GeoIP data.').then(m => setTimeout(() => m.delete().catch(() => {}), 4000));
        }
    }
};
