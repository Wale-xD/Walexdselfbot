const https = require('https');
const fs = require('fs');
const path = require('path');

const dataPath = path.join(__dirname, '../../data/tempmail.json');

function httpsReq(method, hostname, pathStr, data = null, headers = {}) {
    return new Promise((resolve, reject) => {
        const options = {
            hostname,
            path: pathStr,
            method,
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json',
                ...headers
            }
        };
        const req = https.request(options, (res) => {
            let body = '';
            res.on('data', chunk => body += chunk);
            res.on('end', () => {
                try { resolve({ status: res.statusCode, body: JSON.parse(body) }); }
                catch (e) { resolve({ status: res.statusCode, body: {} }); }
            });
        });
        req.on('error', reject);
        if (data) req.write(JSON.stringify(data));
        req.end();
    });
}

function loadData() {
    if (!fs.existsSync(dataPath)) return {};
    try { return JSON.parse(fs.readFileSync(dataPath, 'utf8')); }
    catch (e) { return {}; }
}

function saveData(data) {
    fs.mkdirSync(path.dirname(dataPath), { recursive: true });
    fs.writeFileSync(dataPath, JSON.stringify(data, null, 2));
}

module.exports = {
    name: 'tempmail',
    description: 'Create and manage temporary email addresses.',
    aliases: ['tm', 'tmail'],
    cooldown: 5,
    async execute(client, message, args) {
        const sub = args[0]?.toLowerCase();

        // CREATE
        if (sub === 'create') {
            await message.edit('📧 Creating temp email...').catch(() => {});
            try {
                // Get available domains
                const domainsRes = await httpsReq('GET', 'api.mail.tm', '/domains');
                const domain = domainsRes.body['hydra:member']?.[0]?.domain;
                if (!domain) return message.edit('❌ Could not get mail domain. Try again.').catch(() => {});

                // Generate random credentials
                const rand = Math.random().toString(36).slice(2, 10);
                const address = `${rand}@${domain}`;
                const password = Math.random().toString(36).slice(2, 18);

                // Create account
                const createRes = await httpsReq('POST', 'api.mail.tm', '/accounts', { address, password });
                if (createRes.status !== 201) return message.edit(`❌ Failed to create email: ${JSON.stringify(createRes.body)}`).catch(() => {});

                // Get token
                const tokenRes = await httpsReq('POST', 'api.mail.tm', '/token', { address, password });
                if (!tokenRes.body.token) return message.edit('❌ Failed to get auth token.').catch(() => {});

                // Save to file
                const data = loadData();
                data[address] = { address, password, token: tokenRes.body.token, id: createRes.body.id, created: new Date().toISOString() };
                saveData(data);

                let msg = `**📧 Temp Email Created!**\n\n`;
                msg += `> **Address:** \`${address}\`\n`;
                msg += `> **Password:** ||${password}||\n`;
                msg += `> **Created:** ${new Date().toDateString()}\n\n`;
                msg += `Use \`!tempmail inbox ${address}\` to check emails\n`;
                msg += `Use \`!tempmail list\` to see all your emails`;

                await message.edit(msg).catch(() => {});
            } catch (e) {
                await message.edit(`❌ Error creating email: ${e.message}`).catch(() => {});
            }
        }

        // LIST
        else if (sub === 'list') {
            const data = loadData();
            const emails = Object.values(data);
            if (!emails.length) return message.edit('No temp emails created yet. Use `!tempmail create`').catch(() => {});

            let msg = `**📧 Your Temp Emails (${emails.length}):**\n\n`;
            emails.forEach((e, i) => {
                msg += `**${i + 1}.** \`${e.address}\`\n> Created: ${new Date(e.created).toDateString()}\n\n`;
            });
            msg += `Use \`!tempmail inbox <address>\` to check inbox`;
            await message.edit(msg).catch(() => {});
        }

        // INBOX
        else if (sub === 'inbox') {
            const address = args[1];
            if (!address) return message.edit('Usage: `!tempmail inbox <email>`').catch(() => {});

            const data = loadData();
            const account = data[address];
            if (!account) return message.edit(`❌ Email \`${address}\` not found. Use \`!tempmail list\` to see your emails.`).catch(() => {});

            await message.edit(`📬 Checking inbox for **${address}**...`).catch(() => {});

            try {
                const msgsRes = await httpsReq('GET', 'api.mail.tm', '/messages', null, { 'Authorization': `Bearer ${account.token}` });
                const msgs = msgsRes.body['hydra:member'] || [];

                if (!msgs.length) return message.edit(`**📬 Inbox: ${address}**\n\nNo messages yet.`).catch(() => {});

                let msg = `**📬 Inbox: ${address}**\n${msgs.length} message(s)\n\n`;
                for (const m of msgs.slice(0, 5)) {
                    msg += `**From:** ${m.from?.address || 'Unknown'}\n`;
                    msg += `**Subject:** ${m.subject || '(no subject)'}\n`;
                    msg += `**Date:** ${new Date(m.createdAt).toDateString()}\n\n`;

                    // Get full message body
                    const fullRes = await httpsReq('GET', 'api.mail.tm', `/messages/${m.id}`, null, { 'Authorization': `Bearer ${account.token}` });
                    const body = fullRes.body.text || fullRes.body.html?.replace(/<[^>]*>/g, '') || '(no body)';
                    msg += `**Body:**\n${body.substring(0, 300)}${body.length > 300 ? '...' : ''}\n`;
                    msg += `─────────────────\n`;
                }

                await message.edit(msg).catch(() => {});
            } catch (e) {
                await message.edit(`❌ Failed to fetch inbox: ${e.message}`).catch(() => {});
            }
        }

        // DELETE
        else if (sub === 'delete') {
            const address = args[1];
            if (!address) return message.edit('Usage: `!tempmail delete <email>`').catch(() => {});

            const data = loadData();
            if (!data[address]) return message.edit(`❌ Email \`${address}\` not found.`).catch(() => {});

            delete data[address];
            saveData(data);
            await message.edit(`✅ Deleted \`${address}\` from your list.`).catch(() => {});
        }

        // HELP
        else {
            let msg = `**📧 TempMail Commands:**\n\n`;
            msg += `> \`!tempmail create\` — Create a new temp email\n`;
            msg += `> \`!tempmail list\` — List all your emails\n`;
            msg += `> \`!tempmail inbox <email>\` — Check inbox\n`;
            msg += `> \`!tempmail delete <email>\` — Delete an email`;
            await message.edit(msg).catch(() => {});
        }
    }
};
