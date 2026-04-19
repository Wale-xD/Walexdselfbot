
// Gets the configured output channel, falls back to DM with self
async function getOutputChannel(client) {
    const id = process.env.FILE_OUTPUT;
    if (id) {
        try {
            const ch = await client.channels.fetch(id);
            if (ch) return ch;
        } catch {}
    }
    // Fallback: DM with self
    return getOutputChannel(client);
}

module.exports = {
    name: 'backupchannel',
    description: 'Export server channels and roles to a JSON file sent to your DMs.',
    aliases: ['backup-channels', 'exportserver'],
    async execute(client, message, args) {
        if (!message.guild) return message.edit('This command can only be used in a server.').catch(() => {});
        await message.edit('📦 Backing up server structure...').catch(() => {});
        try {
            const guild = message.guild;
            const backupData = {
                guildName: guild.name,
                guildId: guild.id,
                backupTimestamp: new Date().toISOString(),
                roles: guild.roles.cache.sort((a, b) => b.position - a.position).map(r => ({
                    name: r.name, color: r.hexColor, hoist: r.hoist,
                    permissions: r.permissions.toArray(), mentionable: r.mentionable
                })),
                channels: guild.channels.cache.sort((a, b) => a.position - b.position).map(ch => ({
                    name: ch.name, type: ch.type, topic: ch.topic || null,
                    nsfw: ch.nsfw, parentId: ch.parentId, position: ch.position,
                }))
            };
            const json     = JSON.stringify(backupData, null, 2);
            const fileName = `backup_${guild.name.replace(/[^a-z0-9]/gi, '_')}_${Date.now()}.json`;
            const buf      = Buffer.from(json, 'utf8');

            const dm = await getOutputChannel(client);
            await dm.send({ content: `📦 **Server backup** — ${guild.name} (${guild.memberCount} members)`, files: [{ attachment: buf, name: fileName }] });
            await message.edit(`✅ Backup sent to your **DMs** as \`${fileName}\`!`).catch(() => {});
        } catch (e) {
            console.error('Backup error:', e);
            await message.edit('❌ Failed to create backup.').catch(() => {});
        }
    }
};
