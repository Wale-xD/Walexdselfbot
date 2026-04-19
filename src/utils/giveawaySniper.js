const https = require('https');
const { sendWebhook, COLORS } = require('./sniperWebhook');

// Per-server blacklist/whitelist rules
// Set via .env: GIVEAWAY_BLACKLIST=keyword1,keyword2 (global)
// Per-server rules can be set via the giveaway commands
const enteredGiveaways = new Set(); // message IDs we've already entered

/**
 * Detect if a message looks like a giveaway.
 */
function isGiveawayMessage(message) {
    const giveawayBotIds = [
        '294882584201003009', // GiveawayBot
        '706928430131019887', // Giveaway Boat
        '999485446378938388', // common giveaway bots
        '544350914200387584',
    ];

    // Must be from a bot
    if (!message.author?.bot) return false;

    const content = (message.content || '').toLowerCase();
    const embedText = (message.embeds || [])
        .map(e => `${e.title || ''} ${e.description || ''}`.toLowerCase())
        .join(' ');
    const fullText = content + ' ' + embedText;

    const giveawayKeywords = ['giveaway', 'win', 'prize', 'winner', 'hosted by', 'ends in', '🎉', 'giveway', 'gw '];
    return giveawayKeywords.some(kw => fullText.includes(kw));
}

/**
 * Check if we've already reacted/entered this giveaway.
 */
function alreadyEntered(message) {
    if (enteredGiveaways.has(message.id)) return true;
    // Check if we already reacted with 🎉
    const reaction = (message.reactions?.cache || new Map()).get('🎉');
    if (reaction?.me) return true;
    return false;
}

/**
 * Apply global blacklist/whitelist filtering.
 */
function passesFilter(message, client) {
    const blacklistEnv = process.env.GIVEAWAY_BLACKLIST || '';
    const blacklist = blacklistEnv.split(',').map(k => k.trim().toLowerCase()).filter(Boolean);

    const content = (message.content || '').toLowerCase();
    const embedText = (message.embeds || [])
        .map(e => `${e.title || ''} ${e.description || ''}`.toLowerCase())
        .join(' ');
    const fullText = content + ' ' + embedText;

    // Check global blacklist
    if (blacklist.some(kw => fullText.includes(kw))) return false;

    // Check per-server rules stored on client
    if (client.giveawayRules && message.guild) {
        const rules = client.giveawayRules[message.guild.id];
        if (rules) {
            if (rules.blacklist?.some(kw => fullText.includes(kw.toLowerCase()))) return false;
            if (rules.whitelist?.length && !rules.whitelist.some(kw => fullText.includes(kw.toLowerCase()))) return false;
        }
    }

    return true;
}

/**
 * Try to click a button on the giveaway message (modern giveaway bots use buttons).
 * Falls back to adding a 🎉 reaction.
 */
async function enterGiveaway(message, token) {
    // Try button click first
    const button = findButton(message);
    if (button) {
        const result = await clickButton(message, button, token);
        if (result) return 'button';
    }

    // Fallback: react with 🎉 or any existing reaction
    const reacted = await reactToGiveaway(message, token);
    if (reacted) return 'reaction';

    return null;
}

/**
 * Find the first clickable button in a message's components.
 */
function findButton(message) {
    const components = message.components || [];
    for (const row of components) {
        for (const child of (row.components || row.children || [])) {
            if (child.type === 2 || child.style !== undefined) { // Button type
                return child;
            }
        }
    }
    return null;
}

/**
 * Click a button via the interactions endpoint.
 */
async function clickButton(message, button, token) {
    return new Promise((resolve) => {
        const nonce = String(Math.floor(Math.random() * (10 ** 19 - 10 ** 18) + 10 ** 18));
        const payload = JSON.stringify({
            type: 3,
            nonce,
            guild_id: message.guild?.id,
            channel_id: message.channel?.id,
            message_id: message.id,
            application_id: String(message.author?.id),
            session_id: '0',
            message_flags: 0,
            data: {
                component_type: 2,
                custom_id: button.customId || button.custom_id,
            },
        });

        const req = https.request({
            hostname: 'discord.com',
            path: '/api/v10/interactions',
            method: 'POST',
            headers: {
                Authorization: token,
                'Content-Type': 'application/json',
                'Content-Length': Buffer.byteLength(payload),
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
            },
        }, res => {
            res.resume();
            resolve(res.statusCode >= 200 && res.statusCode < 300);
        });
        req.on('error', () => resolve(false));
        req.write(payload);
        req.end();
    });
}

/**
 * Add a reaction to the giveaway message.
 * Tries 🎉 first, then any existing reactions on the message.
 */
async function reactToGiveaway(message, token) {
    const emojisToTry = ['🎉'];

    // Also try any existing reactions on the message
    if (message.reactions?.cache) {
        for (const [emoji] of message.reactions.cache) {
            if (!emojisToTry.includes(emoji)) emojisToTry.push(emoji);
        }
    }

    for (const emoji of emojisToTry) {
        const encoded = encodeURIComponent(emoji);
        const success = await new Promise((resolve) => {
            const req = https.request({
                hostname: 'discord.com',
                path: `/api/v10/channels/${message.channel?.id}/messages/${message.id}/reactions/${encoded}/@me`,
                method: 'PUT',
                headers: {
                    Authorization: token,
                    'Content-Length': 0,
                    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
                },
            }, res => { res.resume(); resolve(res.statusCode === 204 || res.statusCode === 200); });
            req.on('error', () => resolve(false));
            req.end();
        });
        if (success) return true;
    }
    return false;
}

/**
 * Main handler — called from messageCreate for every bot message.
 */
async function handleGiveawaySnipe(message, client) {
    if (!client.sniperState?.giveaway) return;
    if (!isGiveawayMessage(message)) return;
    if (alreadyEntered(message)) return;
    if (!passesFilter(message, client)) return;

    // Only enter if the message already has at least 1 reaction.
    // This prevents the bot from reacting to normal messages that
    // just happen to contain giveaway keywords (e.g. AFK messages).
    const totalReactions = message.reactions?.cache?.reduce((sum, r) => sum + r.count, 0) ?? 0;
    if (totalReactions < 1) return;

    const token = process.env.TOKEN;
    if (!token) return;

    // Random delay between 2-7 seconds (anti-detection, matches ref bot)
    const delay = 2000 + Math.random() * 5000;
    await new Promise(r => setTimeout(r, delay));

    enteredGiveaways.add(message.id);

    const method = await enterGiveaway(message, token);

    const guildName = message.guild?.name || 'Unknown';
    const channelName = message.channel?.name || 'Unknown';
    const jumpUrl = message.url || `https://discord.com/channels/${message.guild?.id}/${message.channel?.id}/${message.id}`;

    if (method) {
        console.log(`[Giveaway Sniper] ✅ Entered giveaway in ${guildName}/#${channelName} via ${method}`);
        await sendWebhook({
            title: '🎁 Giveaway Entered',
            description: `**Server:** \`${guildName}\`\n**Channel:** \`#${channelName}\`\n**Method:** \`${method}\`\n**Jump:** [Click Here](${jumpUrl})`,
            color: COLORS.info,
            footer: 'WalexD Giveaway Sniper',
        });
    } else {
        console.log(`[Giveaway Sniper] ❌ Failed to enter giveaway in ${guildName}/#${channelName}`);
    }
}

/**
 * Win detection — called for every message that mentions the bot user.
 */
async function handleGiveawayWin(message, client) {
    if (!message.guild || !client.user) return;
    if (!message.author?.bot) return;

    const content = (message.content || '').toLowerCase();
    const myId = client.user.id;
    const mentioned = content.includes(`<@${myId}>`) || content.includes(`<@!${myId}>`);
    if (!mentioned) return;

    const winKeywords = ['congratulations', 'congrats', 'won', 'winner', 'you won'];
    if (!winKeywords.some(kw => content.includes(kw))) return;

    const guildName = message.guild?.name || 'Unknown';
    const channelName = message.channel?.name || 'Unknown';
    const jumpUrl = message.url || `https://discord.com/channels/${message.guild?.id}/${message.channel?.id}/${message.id}`;

    console.log(`[Giveaway Sniper] 🏆 WON A GIVEAWAY in ${guildName}!`);

    await sendWebhook({
        title: '🏆 GIVEAWAY WON!',
        description: `**Server:** \`${guildName}\`\n**Channel:** \`#${channelName}\`\n**Message:**\n> ${message.content.slice(0, 300)}\n\n[Jump to Win Message](${jumpUrl})`,
        color: COLORS.gold,
        content: `@everyone`,
        footer: `Account: ${client.user.tag}`,
    });
}

module.exports = { handleGiveawaySnipe, handleGiveawayWin };
