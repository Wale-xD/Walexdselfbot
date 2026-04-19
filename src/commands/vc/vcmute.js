module.exports = {
    name: 'vcmute',
    description: 'Auto-server-mute a user whenever they join your VC. Usage: vcmute <@user|id>',
    aliases: ['voicemute', 'vmute'],
    async execute(client, message, args) {
        await message.delete().catch(() => {});
        const userId = args[0]?.replace(/[<@!>]/g, '').trim();
        if (!userId || !/^\d{10,20}$/.test(userId))
            return message.channel.send('Usage: `vcmute <@user|id>` — mention or paste their user ID').then(m => setTimeout(() => m.delete().catch(() => {}), 4000));

        if (!client._vcMuted) client._vcMuted = new Set();
        const tag = await client.users.fetch(userId).then(u => u.tag).catch(() => userId);

        if (client._vcMuted.has(userId)) {
            client._vcMuted.delete(userId);
            return message.channel.send(`✅ **vcmute removed** — **${tag}** (\`${userId}\`) will no longer be auto-muted.`).then(m => setTimeout(() => m.delete().catch(() => {}), 5000));
        }
        client._vcMuted.add(userId);
        message.channel.send(`🔇 **vcmute set** — **${tag}** (\`${userId}\`) will be server-muted every time they join your VC. Run \`vcmute\` on them again to remove.`).then(m => setTimeout(() => m.delete().catch(() => {}), 6000));
    }
};
