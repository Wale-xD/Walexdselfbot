const { delay } = require('../../utils/cloneUtils');

module.exports = {
    name: 'cloneserver',
    description: "Clone a server's roles, categories and channels into another server.",
    aliases: ['copyserver', 'cs'],
    async execute(client, message, args) {
        const sourceGuildId = args[0];
        const targetGuildId = args[1];
        const prefix = process.env.PREFIX;

        if (!sourceGuildId || !targetGuildId) {
            return message.edit(`**Usage:** \`${prefix}cloneserver <source_id> <target_id>\``).catch(() => {});
        }

        const sourceGuild = client.guilds.cache.get(sourceGuildId);
        const targetGuild = client.guilds.cache.get(targetGuildId);

        if (!sourceGuild) return message.edit('❌ Source server not found. Make sure the selfbot is in it.').catch(() => {});
        if (!targetGuild) return message.edit('❌ Target server not found. Make sure the selfbot is in it.').catch(() => {});

        const roleMapping     = new Map();
        const categoryMapping = new Map();
        const stats = { roles: 0, categories: 0, channels: 0, failed: 0 };

        // ── Step 1: Delete all channels ───────────────────────────────────────
        await message.edit('`[1/5]` 🗑️ **Deleting channels...**').catch(() => {});
        for (const ch of targetGuild.channels.cache.values()) {
            await ch.delete().catch(() => {});
            await delay(350);
        }

        // ── Step 2: Delete all roles ──────────────────────────────────────────
        await message.edit('`[2/5]` 🗑️ **Deleting roles...**').catch(() => {});
        for (const role of targetGuild.roles.cache.values()) {
            if (role.editable && role.name !== '@everyone') {
                await role.delete().catch(() => {});
                await delay(350);
            }
        }

        // ── Step 3: Clone roles ───────────────────────────────────────────────
        await message.edit('`[3/5]` 👑 **Cloning roles...**').catch(() => {});
        const sourceRoles = [...sourceGuild.roles.cache.values()]
            .filter(r => r.name !== '@everyone' && !r.managed)
            .sort((a, b) => a.position - b.position); // lowest first so positions stack correctly

        for (const role of sourceRoles) {
            try {
                const newRole = await targetGuild.roles.create({
                    name:        role.name,
                    color:       role.hexColor,
                    hoist:       role.hoist,
                    mentionable: role.mentionable,
                    permissions: role.permissions.bitfield, // ← must be BigInt, not the object
                });
                roleMapping.set(role.id, newRole.id);
                stats.roles++;
            } catch (e) {
                console.error(`[cloneserver] role fail: ${role.name} —`, e.message);
                stats.failed++;
            }
            await delay(400);
        }

        // ── Step 4: Clone categories then channels ────────────────────────────
        await message.edit('`[4/5]` 📁 **Cloning categories & channels...**').catch(() => {});
        const allChannels = [...sourceGuild.channels.cache.values()]
            .sort((a, b) => a.position - b.position);

        // Categories first
        for (const ch of allChannels.filter(c => c.type === 'GUILD_CATEGORY')) {
            try {
                const newCat = await targetGuild.channels.create(ch.name, {
                    type: 'GUILD_CATEGORY',
                    position: ch.position,
                });
                categoryMapping.set(ch.id, newCat.id);
                stats.categories++;
            } catch (e) {
                console.error(`[cloneserver] category fail: ${ch.name} —`, e.message);
                stats.failed++;
            }
            await delay(400);
        }

        // Non-category channels
        for (const ch of allChannels.filter(c => c.type !== 'GUILD_CATEGORY')) {
            try {
                const parentId = ch.parentId ? categoryMapping.get(ch.parentId) || null : null;

                // Map permission overwrites to new role IDs
                const perms = [...ch.permissionOverwrites.cache.values()]
                    .map(p => {
                        const targetId = p.type === 'role' ? roleMapping.get(p.id) : p.id;
                        if (!targetId) return null;
                        return { id: targetId, allow: p.allow.bitfield, deny: p.deny.bitfield };
                    })
                    .filter(Boolean);

                const opts = {
                    type:                ch.type,
                    parent:              parentId,
                    permissionOverwrites: perms,
                    nsfw:                ch.nsfw || false,
                };

                if (ch.topic)             opts.topic           = ch.topic;
                if (ch.rateLimitPerUser)  opts.rateLimitPerUser = ch.rateLimitPerUser;
                if (ch.bitrate)           opts.bitrate          = ch.bitrate;
                if (ch.userLimit)         opts.userLimit        = ch.userLimit;

                await targetGuild.channels.create(ch.name, opts);
                stats.channels++;
            } catch (e) {
                console.error(`[cloneserver] channel fail: ${ch.name} —`, e.message);
                stats.failed++;
            }
            await delay(400);
        }

        // ── Step 5: Rename + icon ─────────────────────────────────────────────
        await message.edit('`[5/5]` ⚙️ **Finalizing...**').catch(() => {});
        try { await targetGuild.setName(sourceGuild.name); } catch {}
        try {
            const iconUrl = sourceGuild.iconURL({ dynamic: true, size: 1024 });
            if (iconUrl) await targetGuild.setIcon(iconUrl);
        } catch {}

        await message.edit(
            `✅ **Server Clone Complete!**\n\`\`\`` +
            `Roles:      ${stats.roles}\n` +
            `Categories: ${stats.categories}\n` +
            `Channels:   ${stats.channels}\n` +
            `Failed:     ${stats.failed}\`\`\``
        ).catch(() => {});
    }
};
