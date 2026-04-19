const https = require('https');
const { sendWebhook, COLORS } = require('./sniperWebhook');

const INVITE_REGEX = /(?:discord\.gg\/|discord\.com\/invite\/)([a-zA-Z0-9]+)/g;
const joinHistory = []; // timestamps of recent joins
const MAX_JOINS_PER_HOUR = 5;

/**
 * Main handler — called from messageCreate for every message.
 * Only runs if INVITE_SNIPER=true is set in .env
 */
async function handleInviteSnipe(message, client) {
    if (process.env.INVITE_SNIPER !== 'true') return;
    if (!message.author?.bot) return; // only auto-join from bot messages to reduce noise

    const token = process.env.TOKEN;
    if (!token) return;

    // Rate limit: max 5 joins per hour
    const now = Date.now();
    const recentJoins = joinHistory.filter(t => now - t < 3600000);
    if (recentJoins.length >= MAX_JOINS_PER_HOUR) return;

    const codes = [...(message.content || '').matchAll(INVITE_REGEX)].map(m => m[1]);
    if (!codes.length) return;

    for (const code of codes) {
        // Don't join servers we're already in
        const alreadyIn = client.guilds.cache.some(g =>
            g.vanityURLCode === code
        );
        if (alreadyIn) continue;

        const result = await joinServer(code, token);
        if (result.success) {
            joinHistory.push(Date.now());
            console.log(`[Invite Sniper] ✅ Joined server via invite: ${code}`);
            await sendWebhook({
                title: '🔗 Server Joined',
                description: `**Invite:** \`${code}\`\n**Server:** \`${result.guildName || 'Unknown'}\``,
                color: COLORS.success,
                footer: 'WalexD Invite Sniper',
            });
        } else {
            console.log(`[Invite Sniper] ❌ Failed to join invite: ${code} — HTTP ${result.status}`);
        }
    }
}

async function joinServer(code, token) {
    return new Promise((resolve) => {
        const payload = '{}';
        const req = https.request({
            hostname: 'discord.com',
            path: `/api/v10/invites/${code}`,
            method: 'POST',
            headers: {
                Authorization: token,
                'Content-Type': 'application/json',
                'Content-Length': Buffer.byteLength(payload),
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
            },
        }, res => {
            let d = ''; res.on('data', c => d += c);
            res.on('end', () => {
                try {
                    const body = JSON.parse(d);
                    resolve({ success: res.statusCode >= 200 && res.statusCode < 300, status: res.statusCode, guildName: body?.guild?.name });
                } catch {
                    resolve({ success: false, status: res.statusCode });
                }
            });
        });
        req.on('error', () => resolve({ success: false, status: 0 }));
        req.write(payload);
        req.end();
    });
}

module.exports = { handleInviteSnipe };
