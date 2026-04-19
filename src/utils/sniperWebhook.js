const https = require('https');

// Colors
const COLORS = {
    success: 0x2ECC71,  // green
    fail:    0xE74C3C,  // red
    info:    0x3498DB,  // blue
    gold:    0xF1C40F,  // gold (win)
    orange:  0xE67E22,  // orange (already redeemed)
};

let lastSent = 0;
const WEBHOOK_INTERVAL_MS = 1200;

/**
 * Send a rich embed to the configured webhook URL.
 * @param {object} opts - { title, description, color, content, footer }
 */
async function sendWebhook(opts) {
    const webhookUrl = process.env.SNIPER_WEBHOOK;
    if (!webhookUrl) return;

    const now = Date.now();
    const wait = WEBHOOK_INTERVAL_MS - (now - lastSent);
    if (wait > 0) await new Promise(r => setTimeout(r, wait));
    lastSent = Date.now();

    const payload = JSON.stringify({
        content: opts.content || '',
        username: 'WalexD Sniper',
        embeds: [{
            title: opts.title,
            description: opts.description,
            color: opts.color || COLORS.info,
            timestamp: new Date().toISOString(),
            footer: opts.footer ? { text: opts.footer } : undefined,
        }],
    });

    return new Promise((resolve) => {
        const url = new URL(webhookUrl);
        const req = https.request({
            hostname: url.hostname,
            path: url.pathname + url.search,
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Content-Length': Buffer.byteLength(payload),
            },
        }, res => {
            res.resume();
            resolve(res.statusCode);
        });
        req.on('error', () => resolve(null));
        req.write(payload);
        req.end();
    });
}

module.exports = { sendWebhook, COLORS };
