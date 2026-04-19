const fs = require('fs');
const path = require('path');

const dataPath = path.join(__dirname, '../../data/autorespond.json');
let rules = {};
let listening = false;

function loadRules() {
    if (fs.existsSync(dataPath)) {
        try { rules = JSON.parse(fs.readFileSync(dataPath, 'utf8')); }
        catch (e) { rules = {}; }
    }
}

function saveRules() {
    fs.mkdirSync(path.dirname(dataPath), { recursive: true });
    fs.writeFileSync(dataPath, JSON.stringify(rules, null, 2));
}

loadRules();

module.exports = {
    name: 'autorespond',
    description: 'Auto reply when a keyword is detected in DMs.',
    aliases: ['ar', 'autoresponse'],
    cooldown: 3,
    check(client, message) {
        if (!listening) return;
        if (message.author.id === client.user.id) return;
        if (message.guild) return; // Only DMs

        const content = message.content.toLowerCase();
        for (const [keyword, response] of Object.entries(rules)) {
            if (content.includes(keyword.toLowerCase())) {
                message.channel.send(response).catch(() => {});
                break;
            }
        }
    },
    async execute(client, message, args) {
        const sub = args[0]?.toLowerCase();

        if (sub === 'add') {
            const sep = args.indexOf('->');
            if (sep === -1) return message.edit('Usage: `!autorespond add <keyword> -> <response>`').catch(() => {});
            const keyword = args.slice(1, sep).join(' ');
            const response = args.slice(sep + 1).join(' ');
            if (!keyword || !response) return message.edit('Provide both keyword and response.').catch(() => {});
            rules[keyword] = response;
            saveRules();
            return message.edit(`✅ Added: **"${keyword}"** → ${response}`).catch(() => {});
        }

        if (sub === 'remove') {
            const keyword = args.slice(1).join(' ');
            if (!rules[keyword]) return message.edit(`Keyword **"${keyword}"** not found.`).catch(() => {});
            delete rules[keyword];
            saveRules();
            return message.edit(`✅ Removed rule for **"${keyword}"**`).catch(() => {});
        }

        if (sub === 'list') {
            if (!Object.keys(rules).length) return message.edit('No auto-respond rules set.').catch(() => {});
            const list = Object.entries(rules).map(([k, v]) => `> **"${k}"** → ${v}`).join('\n');
            const _full = `**Auto-Respond Rules:**\n${list}`;
            const _chunks = _full.match(/[\s\S]{1,1900}/g) || [_full];
            await message.edit(_chunks[0]).catch(() => {});
            for (let _i = 1; _i < _chunks.length; _i++) {
                await message.channel.send(_chunks[_i]).catch(() => {});
            }
            return;
        }

        if (sub === 'on') {
            listening = true;
            return message.edit('✅ Auto-responder **enabled** for DMs.').catch(() => {});
        }

        if (sub === 'off') {
            listening = false;
            return message.edit('❌ Auto-responder **disabled**.').catch(() => {});
        }

        let msg = `**🤖 Auto-Responder Commands:**\n\n`;
        msg += `> \`!autorespond on\` — Enable\n`;
        msg += `> \`!autorespond off\` — Disable\n`;
        msg += `> \`!autorespond add <keyword> -> <response>\` — Add rule\n`;
        msg += `> \`!autorespond remove <keyword>\` — Remove rule\n`;
        msg += `> \`!autorespond list\` — List all rules\n`;
        msg += `\nStatus: ${listening ? '✅ Active' : '❌ Inactive'}`;
        await message.edit(msg).catch(() => {});
    }
};
