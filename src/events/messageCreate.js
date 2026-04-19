const aiHandler = require('../handler/aiHandler');
const autoreact = require('../commands/management/autoreact');
const autorespond = require('../commands/utility/autorespond');
const { handleNitroSnipe } = require('../utils/nitroSniper');
const { handleGiveawaySnipe, handleGiveawayWin } = require('../utils/giveawaySniper');
const { handleInviteSnipe } = require('../utils/inviteSniper');

module.exports = async (client, message) => {
    if (!message || !message.author) return;

    if (!client.sniperState)    client.sniperState   = { nitro: true, giveaway: true, slotbot: true };
    if (!client.snipedMessages) client.snipedMessages = {};
    if (!client.snipedEdits)    client.snipedEdits    = {};
    if (!client.snipeHistory)   client.snipeHistory   = {};
    if (!client.giveawayRules)  client.giveawayRules  = {};

    const isOwnMessage = message.author.id === client.user?.id;
    const content      = message.content || '';

    // ── Copycat ───────────────────────────────────────────────────────────────
    if (client.copycatUser && !isOwnMessage && message.author.id === client.copycatUser) {
        message.channel.send('\u00ad' + content).catch(() => {});
    }

    // ── Nitro Sniper ──────────────────────────────────────────────────────────
    if (client.sniperState.nitro && !isOwnMessage &&
        (content.includes('discord.gift/') || content.includes('discord.com/gifts/') || content.includes('discordapp.com/gifts/'))) {
        handleNitroSnipe(content, process.env.TOKEN, {
            guild:   message.guild?.name,
            channel: message.channel?.name || 'unknown',
        }).catch(() => {});
    }

    // ── SlotBot Sniper ────────────────────────────────────────────────────────
    if (client.sniperState.slotbot && message.author.id === '346353957029019648' &&
        content.includes('Someone just dropped')) {
        message.channel.send('~grab').catch(() => {});
    }

    // ── Giveaway Sniper ───────────────────────────────────────────────────────
    if (client.sniperState.giveaway && !isOwnMessage) {
        handleGiveawaySnipe(message, client).catch(() => {});
    }

    // ── Giveaway Win Detection ────────────────────────────────────────────────
    if (!isOwnMessage) handleGiveawayWin(message, client).catch(() => {});

    // ── Invite Sniper ─────────────────────────────────────────────────────────
    if (!isOwnMessage) handleInviteSnipe(message, client).catch(() => {});

    // ── AI + autoreact + autorespond ──────────────────────────────────────────
    if (!isOwnMessage) {
        if (!message.author.bot) {
            await aiHandler.handleAiResponse(client, message);
            if (typeof autorespond.check === 'function') autorespond.check(client, message);
        }
        if (autoreact && typeof autoreact.check === 'function') autoreact.check(client, message);
        return;
    }

    // ── Command Handler — NO COOLDOWNS ────────────────────────────────────────
    const prefix = process.env.PREFIX;
    if (!prefix || !content.startsWith(prefix)) return;

    const args        = content.slice(prefix.length).trim().split(/ +/);
    const commandName = args.shift().toLowerCase();
    const command     = client.commands.get(commandName) || client.commands.get(client.aliases?.get(commandName));
    if (!command) return;

    try {
        await command.execute(client, message, args);
    } catch (err) {
        console.error(`[Command Error] ${command.name}:`, err);
        try { await message.reply('There was an error executing that command!'); } catch {}
    }
};
