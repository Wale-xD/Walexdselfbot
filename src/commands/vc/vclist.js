module.exports = {
    name: 'vclist',
    description: 'List all active VC punishments.',
    aliases: ['vcpunishments', 'vcbans'],
    async execute(client, message, args) {
        await message.delete().catch(() => {});

        async function fmt(set) {
            if (!set?.size) return 'none';
            const lines = [];
            for (const id of set) {
                const tag = await client.users.fetch(id).then(u => u.tag).catch(() => id);
                lines.push(`**${tag}** (\`${id}\`)`);
            }
            return lines.join('\n> ');
        }

        const banned   = await fmt(client._vcBanned);
        const muted    = await fmt(client._vcMuted);
        const deafened = await fmt(client._vcDeafened);

        await message.channel.send(
            `**🔨 vcban** (auto-kick):\n> ${banned}\n\n` +
            `**🔇 vcmute** (auto-mute):\n> ${muted}\n\n` +
            `**🔕 vcdeafen** (auto-deafen):\n> ${deafened}`
        ).then(m => setTimeout(() => m.delete().catch(() => {}), 15000));
    }
};
