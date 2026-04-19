const https = require('https');
const fs = require('fs');
const path = require('path');
const { sendWebhook, COLORS } = require('./sniperWebhook');

// Matches all known Discord gift URL formats
const NITRO_REGEX = /(?:discord\.gift\/|discord\.com\/gifts\/|discordapp\.com\/gifts\/)([a-zA-Z0-9]{16,24})/g;

// Cache of already-tried codes so we never double-attempt
const usedCodesPath = path.join(__dirname, '../data/tried-nitro-codes.json');
let usedCodes = new Set();

function loadUsedCodes() {
    try {
        if (fs.existsSync(usedCodesPath)) {
            const raw = fs.readFileSync(usedCodesPath, 'utf8');
            usedCodes = new Set(JSON.parse(raw));
            console.log(`[Nitro Sniper] Loaded ${usedCodes.size} previously tried codes.`);
        }
    } catch { usedCodes = new Set(); }
}

function saveUsedCodes() {
    try {
        fs.mkdirSync(path.dirname(usedCodesPath), { recursive: true });
        fs.writeFileSync(usedCodesPath, JSON.stringify([...usedCodes]));
    } catch {}
}

loadUsedCodes();

/**
 * Attempt to redeem a nitro code via Discord API.
 * Returns the parsed response body.
 */
async function redeemCode(code, token) {
    return new Promise((resolve) => {
        const payload = '{}';
        const req = https.request({
            hostname: 'discord.com',
            path: `/api/v10/entitlements/gift-codes/${code}/redeem`,
            method: 'POST',
            headers: {
                Authorization: token,
                'Content-Type': 'application/json',
                'Content-Length': Buffer.byteLength(payload),
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
            },
        }, res => {
            let data = '';
            res.on('data', c => data += c);
            res.on('end', () => {
                try { resolve({ status: res.statusCode, body: JSON.parse(data) }); }
                catch { resolve({ status: res.statusCode, body: {} }); }
            });
        });
        req.on('error', () => resolve({ status: 0, body: {} }));
        req.write(payload);
        req.end();
    });
}

/**
 * Main handler — called from messageCreate with the full message content.
 * Finds all nitro codes and attempts to claim each one.
 */
async function handleNitroSnipe(messageContent, token, messageInfo) {
    if (!process.env.TOKEN) return;

    const matches = [...messageContent.matchAll(NITRO_REGEX)];
    if (!matches.length) return;

    for (const match of matches) {
        const code = match[1];
        if (usedCodes.has(code)) continue;

        usedCodes.add(code);
        saveUsedCodes();

        console.log(`[Nitro Sniper] 🎁 Code found: ${code} — attempting to claim...`);
        const start = Date.now();

        const { status, body } = await redeemCode(code, token);
        const elapsed = ((Date.now() - start) / 1000).toFixed(3);

        let resultTitle, resultDesc, color, ping = '';

        if (status >= 200 && status < 300) {
            // SUCCESS
            resultTitle = '🎉 Nitro CLAIMED!';
            resultDesc = `**Code:** \`${code}\`\n**Status:** ✅ Successfully redeemed!\n**Latency:** \`${elapsed}s\``;
            color = COLORS.success;
            ping = '@everyone';
            console.log(`[Nitro Sniper] ✅ CLAIMED: ${code} in ${elapsed}s`);
        } else {
            const msg = body?.message || '';
            if (msg.toLowerCase().includes('already been redeemed')) {
                resultTitle = '⚠️ Nitro Already Redeemed';
                resultDesc = `**Code:** \`${code}\`\n**Status:** ⚠️ Already redeemed\n**Latency:** \`${elapsed}s\``;
                color = COLORS.orange;
                console.log(`[Nitro Sniper] ⚠️ Already redeemed: ${code}`);
            } else if (msg.toLowerCase().includes('unknown gift code') || status === 404) {
                resultTitle = '❌ Invalid Nitro Code';
                resultDesc = `**Code:** \`${code}\`\n**Status:** ❌ Invalid/expired\n**Latency:** \`${elapsed}s\``;
                color = COLORS.fail;
                console.log(`[Nitro Sniper] ❌ Invalid code: ${code}`);
            } else if (status === 429) {
                resultTitle = '🐌 Nitro Rate Limited';
                resultDesc = `**Code:** \`${code}\`\n**Status:** 🐌 Rate limited\n**Retry After:** \`${body?.retry_after || '?'}s\``;
                color = COLORS.fail;
                console.log(`[Nitro Sniper] 🐌 Rate limited on: ${code}`);
            } else {
                resultTitle = '❌ Nitro Snipe Failed';
                resultDesc = `**Code:** \`${code}\`\n**Status:** ❌ Failed (HTTP ${status})\n**Latency:** \`${elapsed}s\``;
                color = COLORS.fail;
                console.log(`[Nitro Sniper] ❌ Failed: ${code} — HTTP ${status}`);
            }
        }

        // Add where it was found
        if (messageInfo) {
            resultDesc += `\n**Found in:** ${messageInfo.guild ? `\`${messageInfo.guild}\`` : 'DM'} / \`#${messageInfo.channel}\``;
        }

        await sendWebhook({
            title: resultTitle,
            description: resultDesc,
            color,
            content: ping,
            footer: 'WalexD Nitro Sniper',
        });
    }
}

module.exports = { handleNitroSnipe };
