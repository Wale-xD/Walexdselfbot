module.exports = {
    name: 'vcban',
    description: 'Auto-kick a user whenever they join your VC. Usage: vcban <@user|id>',
    aliases: ['voiceban', 'vban'],
    async execute(client, message, args) {
        await message.delete().catch(() => {});
        const userId = args[0]?.replace(/[<@!>]/g, '').trim();
        if (!userId || !/^\d{10,20}$/.test(userId))
            return message.channel.send('Usage: `vcban <@user|id>` — mention or paste their user ID').then(m => setTimeout(() => m.delete().catch(() => {}), 4000));

        if (!client._vcBanned) client._vcBanned = new Set();
        const tag = await client.users.fetch(userId).then(u => u.tag).catch(() => userId);

        if (client._vcBanned.has(userId)) {
            client._vcBanned.delete(userId);
            return message.channel.send(`✅ **vcban removed** — **${tag}** (\`${userId}\`) can now join your VC.`).then(m => setTimeout(() => m.delete().catch(() => {}), 5000));
        }
        client._vcBanned.add(userId);
        message.channel.send(`🔨 **vcban set** — **${tag}** (\`${userId}\`) will be kicked every time they join your VC. Run \`vcban\` on them again to remove.`).then(m => setTimeout(() => m.delete().catch(() => {}), 6000));
    }
};
