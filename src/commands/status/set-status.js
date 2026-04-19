const { RichPresence } = require('discord.js-selfbot-v13');
const fs   = require('fs');
const path = require('path');

// ── Persistent custom status storage ─────────────────────────────────────────
const dataDir  = path.join(__dirname, '../../../data');
const dataFile = path.join(dataDir, 'custom_statuses.json');

function loadStatuses() {
    try {
        if (!fs.existsSync(dataFile)) return {};
        return JSON.parse(fs.readFileSync(dataFile, 'utf8'));
    } catch { return {}; }
}
function saveStatuses(data) {
    fs.mkdirSync(dataDir, { recursive: true });
    fs.writeFileSync(dataFile, JSON.stringify(data, null, 2));
}

// ── Built-in statuses (always present) ────────────────────────────────────────
const BUILT_IN = {
    respect: {
        details: 'Self Respect', state: 'Chapter 1',
        largeImage: 'https://cdn.discordapp.com/attachments/1218882306475950204/1233074089778876467/pngimg.com_-_number1_PNG14889.png?ex=662bc53c&is=662a73bc&hm=fafb310a8226b5afe86286ae5959e3bb23287f9291793973c969c46296416d85&',
        largeText: 'Priority One',
    },
    improve: {
        details: 'Self Improvement', state: 'Chapter 2',
        largeImage: 'https://cdn.discordapp.com/attachments/1218882306475950204/1233074090244440094/number-2-tm-photo-16.png?ex=662bc53c&is=662a73bc&hm=931e899b927203b1cf52080c872de42217ddd1543b8e051322b0db09fa16d74f&',
        largeText: 'Daily Grind',
    },
    diet: {
        details: 'Proper Diet', state: 'Chapter 3',
        largeImage: 'https://cdn.discordapp.com/attachments/1218882306475950204/1233074090647224340/images_1.png?ex=662bc53c&is=662a73bc&hm=c4d084292296c819f07b9151af8533490849086838032573f7ac7c2f5dff1a15&',
        largeText: 'Healthy Life',
    },
    afk: {
        details: 'Currently Away', state: 'brb in a bit',
        largeImage: 'https://cdn.discordapp.com/avatars/1210993586187796510/a_adfe2482217fe513c7000a3f77b79bc1.gif?size=1024',
        largeText: 'AFK',
    }
};

let statusInterval = null;
let rpcStartTime   = null;
const validTypes   = ['PLAYING', 'STREAMING', 'LISTENING', 'WATCHING', 'COMPETING'];

function getAllStatuses() {
    return { ...BUILT_IN, ...loadStatuses() };
}

function setPresence(client, cfg, type = 'PLAYING') {
    if (!client || !cfg) return;
    const rpc = new RichPresence(client)
        .setType(type.toUpperCase())
        .setURL('https://www.twitch.tv/walexd')
        .setName('WalexD Selfbot')
        .setDetails(cfg.details)
        .setState(cfg.state)
        .setAssetsLargeImage(cfg.largeImage || '')
        .setAssetsLargeText(cfg.largeText || '')
        .addButton('Source Code', 'https://github.com/your-repo')
        .addButton('Discord', 'https://discord.gg/your-server');
    if (rpcStartTime) rpc.setStartTimestamp(rpcStartTime);
    client.user.setActivity(rpc);
}

module.exports = {
    name: 'status',
    description: 'Manage your Rich Presence status.',
    aliases: ['rpc', 'setstatus'],
    async execute(client, message, args) {
        const sub    = args[0]?.toLowerCase() || 'help';
        const prefix = process.env.PREFIX;
        const all    = getAllStatuses();

        // ── status add <name> "<details>" "<state>" ───────────────────────────
        // Usage: $status add gaming "Playing some games" "Having fun"
        if (sub === 'add') {
            const name = args[1]?.toLowerCase();
            // Everything after the name, split on | as delimiter
            // Usage: $status add <name> <details> | <state>
            const rest = args.slice(2).join(' ');
            const parts = rest.split('|').map(s => s.trim());
            const details = parts[0] || rest;
            const state   = parts[1] || 'WalexD Selfbot';

            if (!name || !details) {
                return message.edit(
                    `**Usage:** \`${prefix}status add <name> <details> | <state>\`\n` +
                    `**Example:** \`${prefix}status add gaming Playing Valorant | Ranked Match\`\n` +
                    `*(use | to separate the details line from the state line)*`
                ).catch(() => {});
            }
            if (BUILT_IN[name]) return message.edit(`❌ Can't overwrite built-in status **${name}**.`).catch(() => {});

            const custom = loadStatuses();
            custom[name] = { details, state, largeImage: '', largeText: name };
            saveStatuses(custom);
            return message.edit(`✅ Custom status **${name}** added!\n> Details: *${details}*\n> State: *${state}*`).catch(() => {});
        }

        // ── status remove <name> ──────────────────────────────────────────────
        if (sub === 'remove' || sub === 'delete') {
            const name = args[1]?.toLowerCase();
            if (!name) return message.edit(`Usage: \`${prefix}status remove <name>\``).catch(() => {});
            if (BUILT_IN[name]) return message.edit(`❌ Can't remove built-in status **${name}**.`).catch(() => {});
            const custom = loadStatuses();
            if (!custom[name]) return message.edit(`❌ No custom status named **${name}**.`).catch(() => {});
            delete custom[name];
            saveStatuses(custom);
            return message.edit(`✅ Removed custom status **${name}**.`).catch(() => {});
        }

        // ── status set <type> <name> ──────────────────────────────────────────
        if (sub === 'set') {
            const type = args[1]?.toUpperCase();
            const name = args[2]?.toLowerCase();
            if (!type || !validTypes.includes(type))
                return message.edit(`Invalid type. Use: \`${validTypes.join(', ').toLowerCase()}\``).catch(() => {});
            if (!name || !all[name])
                return message.edit(`Status **${name || '?'}** not found. Use \`${prefix}status list\` to see all.`).catch(() => {});
            if (statusInterval) { clearInterval(statusInterval); statusInterval = null; }
            rpcStartTime = Date.now();
            setPresence(client, all[name], type);
            return message.edit(`✅ Status set to **${type.toLowerCase()} ${name}**.`).catch(() => {});
        }

        // ── status loop <type> ────────────────────────────────────────────────
        if (sub === 'loop') {
            const type = args[1]?.toUpperCase();
            if (!type || !validTypes.includes(type))
                return message.edit(`Please specify a type: \`${validTypes.join(', ').toLowerCase()}\``).catch(() => {});
            if (statusInterval) return message.edit('Status loop is already running. Use `status stop` first.').catch(() => {});
            const keys = Object.keys(all);
            let idx = 0;
            rpcStartTime = Date.now();
            setPresence(client, all[keys[idx]], type);
            statusInterval = setInterval(() => {
                idx = (idx + 1) % keys.length;
                setPresence(client, all[keys[idx]], type);
            }, 15000);
            return message.edit(`🔄 Status loop started (${keys.length} statuses, rotating every 15s).`).catch(() => {});
        }

        // ── status stop ───────────────────────────────────────────────────────
        if (sub === 'stop') {
            if (statusInterval) { clearInterval(statusInterval); statusInterval = null; }
            rpcStartTime = null;
            client.user.setActivity(null);
            return message.edit('✅ RPC status cleared.').catch(() => {});
        }

        // ── status list ───────────────────────────────────────────────────────
        if (sub === 'list') {
            const custom   = loadStatuses();
            const builtIns = Object.keys(BUILT_IN).map(k => `\`${k}\``).join(', ');
            const customs  = Object.keys(custom).length
                ? Object.keys(custom).map(k => `\`${k}\` — *${custom[k].details}* | *${custom[k].state}*`).join('\n')
                : 'None yet.';
            return message.edit(
                `**📋 Available Statuses**\n\n` +
                `**Built-in:** ${builtIns}\n\n` +
                `**Custom:**\n${customs}`
            ).catch(() => {});
        }

        // ── help ──────────────────────────────────────────────────────────────
        return message.edit(
            `**🎮 Status Commands**\n\n` +
            `\`${prefix}status set <type> <name>\` — Set a status\n` +
            `\`${prefix}status add <name> <details> | <state>\` — Add a custom status\n` +
            `\`${prefix}status remove <name>\` — Remove a custom status\n` +
            `\`${prefix}status list\` — List all statuses\n` +
            `\`${prefix}status loop <type>\` — Loop through all statuses\n` +
            `\`${prefix}status stop\` — Clear status\n\n` +
            `**Types:** \`playing, streaming, listening, watching, competing\`\n\n` +
            `**Example:** \`${prefix}status add gaming Playing Valorant | Ranked Match\`\n` +
            `**Example:** \`${prefix}status set playing gaming\``
        ).catch(() => {});
    }
};
