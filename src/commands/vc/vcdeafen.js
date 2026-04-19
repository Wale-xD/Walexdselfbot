module.exports = {
    name: 'vcdeafen',
    description: 'Auto-server-deafen a user whenever they join your VC. Usage: vcdeafen <@user|id>',
    aliases: ['voicedeafen', 'vdeaf', 'vcdeaf'],
    async execute(client, message, args) {
        await message.delete().catch(() => {});
        const userId = args[0]?.replace(/[<@!>]/g, '').trim();
        if (!userId || !/^\d{10,20}$/.test(userId))
            return message.channel.send('Usage: `vcdeafen <@user|id>` — mention or paste their user ID').then(m => setTimeout(() => m.delete().catch(() => {}), 4000));

        if (!client._vcDeafened) client._vcDeafened = new Set();
        const tag = await client.users.fetch(userId).then(u => u.tag).catch(() => userId);

        if (client._vcDeafened.has(userId)) {
            client._vcDeafened.delete(userId);
            return message.channel.send(`✅ **vcdeafen removed** — **${tag}** (\`${userId}\`) will no longer be auto-deafened.`).then(m => setTimeout(() => m.delete().catch(() => {}), 5000));
        }
        client._vcDeafened.add(userId);
        message.channel.send(`🔕 **vcdeafen set** — **${tag}** (\`${userId}\`) will be server-deafened every time they join your VC. Run \`vcdeafen\` on them again to remove.`).then(m => setTimeout(() => m.delete().catch(() => {}), 6000));
    }
};
