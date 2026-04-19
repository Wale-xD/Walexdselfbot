const backups = {};

async function getOutputChannel(client) {
    const id = process.env.FILE_OUTPUT;
    if (id) {
        try {
            const ch = await client.channels.fetch(id);
            if (ch) return ch;
        } catch {}
    }
    return client.users.createDM(client.user.id); // fallback to self DM
}

async function createBackup(guild) {
    const data = { name: guild.name, roles: [], categories: [], channels: [] };

    // Roles (skip @everyone and managed/bot roles)
    guild.roles.cache
        .sort((a, b) => a.position - b.position)
        .forEach(role => {
            if (role.name !== '@everyone' && !role.managed) {
                data.roles.push({
                    name: role.name, color: role.hexColor,
                    hoist: role.hoist, mentionable: role.mentionable,
                    permissions: role.permissions.toArray(),
                });
            }
        });

    // Categories first (needed as parents for channels)
    guild.channels.cache
        .filter(ch => ch.type === 'GUILD_CATEGORY')
        .sort((a, b) => a.position - b.position)
        .forEach(ch => {
            data.categories.push({ name: ch.name, position: ch.position });
        });

    // Channels (text, voice, stage, news — not categories)
    guild.channels.cache
        .filter(ch => ch.type !== 'GUILD_CATEGORY')
        .sort((a, b) => a.position - b.position)
        .forEach(ch => {
            data.channels.push({
                name: ch.name,
                type: ch.type,
                topic: ch.topic || null,
                nsfw: ch.nsfw || false,
                position: ch.position,
                parentName: ch.parent?.name || null,
            });
        });

    return data;
}

module.exports = {
    name: 'backup',
    description: 'Manage server backups. Sends backup file to FILE_OUTPUT channel.',
    aliases: ['serverbackup'],
    async execute(client, message, args) {
        if (!message.guild) return message.edit('This command can only be used in a server.').catch(() => {});
        const sub    = args[0]?.toLowerCase() || 'help';
        const name   = args[1];
        const prefix = process.env.PREFIX;
        const guild  = message.guild;

        // ── CREATE ────────────────────────────────────────────────────────────
        if (sub === 'create') {
            if (!name) return message.edit(`Usage: \`${prefix}backup create <name>\``).catch(() => {});
            await message.edit(`📦 Creating backup **${name}**...`).catch(() => {});

            const data = await createBackup(guild);
            const json = JSON.stringify(data, null, 2);
            backups[name] = json;

            try {
                const out = await getOutputChannel(client);
                await out.send({
                    content: `📦 **Backup: ${name}** — ${guild.name} — ${new Date().toDateString()}\n` +
                             `Roles: ${data.roles.length} | Categories: ${data.categories.length} | Channels: ${data.channels.length}`,
                    files: [{ attachment: Buffer.from(json, 'utf8'), name: `${name}.json` }]
                });
                await message.edit(`✅ Backup **${name}** created and sent as a JSON file!`).catch(() => {});
            } catch {
                await message.edit(`✅ Backup **${name}** saved in memory (could not send file — check FILE_OUTPUT setting).`).catch(() => {});
            }
            return;
        }

        // ── LOAD ──────────────────────────────────────────────────────────────
        if (sub === 'load') {
            if (!name) return message.edit(`Usage: \`${prefix}backup load <name>\``).catch(() => {});
            if (!backups[name]) return message.edit(
                `❌ Backup **${name}** not found in memory.\n` +
                `Backups reset on bot restart. Use \`${prefix}backup create\` to make a new one first.`
            ).catch(() => {});

            await message.edit(`🔄 Restoring from backup **${name}**... This will take a moment.`).catch(() => {});
            const bd = JSON.parse(backups[name]);

            // Step 1: Delete all existing channels
            for (const ch of guild.channels.cache.values()) {
                await ch.delete().catch(() => {});
                await new Promise(r => setTimeout(r, 300));
            }

            // Step 2: Delete all existing roles (skip @everyone + managed)
            for (const r of guild.roles.cache.values()) {
                if (r.name !== '@everyone' && !r.managed) {
                    await r.delete().catch(() => {});
                    await new Promise(r2 => setTimeout(r2, 300));
                }
            }

            // Step 3: Re-create roles (lowest position first)
            for (const rd of bd.roles) {
                await guild.roles.create({
                    name: rd.name,
                    color: rd.color,
                    hoist: rd.hoist,
                    mentionable: rd.mentionable,
                    permissions: rd.permissions,
                }).catch(() => {});
                await new Promise(r => setTimeout(r, 300));
            }

            // Step 4: Re-create categories first
            for (const cat of (bd.categories || [])) {
                await guild.channels.create(cat.name, { type: 'GUILD_CATEGORY' }).catch(() => {});
                await new Promise(r => setTimeout(r, 300));
            }

            // Step 5: Re-create channels, linking to their parent category by name
            for (const cd of bd.channels) {
                const parent = cd.parentName
                    ? guild.channels.cache.find(c => c.name === cd.parentName && c.type === 'GUILD_CATEGORY') || null
                    : null;
                await guild.channels.create(cd.name, {
                    type: cd.type,
                    topic: cd.topic,
                    nsfw: cd.nsfw,
                    parent,
                }).catch(() => {});
                await new Promise(r => setTimeout(r, 300));
            }

            // Send confirmation to output channel since the original message channel may be deleted
            try {
                const out = await getOutputChannel(client);
                await out.send(`✅ Backup **${name}** restored in **${guild.name}**!\nRoles: ${bd.roles.length} | Categories: ${bd.categories?.length || 0} | Channels: ${bd.channels.length}`);
            } catch {}
            return;
        }

        // ── LIST ──────────────────────────────────────────────────────────────
        if (sub === 'list') {
            const keys = Object.keys(backups);
            if (!keys.length) return message.edit(`No backups in memory. Use \`${prefix}backup create <name>\` to make one.`).catch(() => {});
            const details = keys.map(k => {
                const bd = JSON.parse(backups[k]);
                return `\`${k}\` — ${bd.roles.length} roles, ${bd.categories?.length || 0} cats, ${bd.channels.length} channels`;
            }).join('\n');
            return message.edit(`📦 **Backups in memory:**\n${details}`).catch(() => {});
        }

        // ── HELP ──────────────────────────────────────────────────────────────
        await message.edit(
            `**📦 Backup Commands**\n\n` +
            `\`${prefix}backup create <name>\` — Backup roles, categories + channels; sends JSON to FILE_OUTPUT\n` +
            `\`${prefix}backup load <name>\` — Restore from backup (must be in memory from this session)\n` +
            `\`${prefix}backup list\` — List all backups in memory\n\n` +
            `> ⚠️ Backups reset when the bot restarts. Keep the JSON file sent to your output channel.`
        ).catch(() => {});
    }
};
