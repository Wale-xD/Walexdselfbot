module.exports = {
    name: 'antinuke',
    description: 'Toggle anti-nuke protection. Auto-bans users who ban/kick/add bots.',
    aliases: ['antiraid', 'ar', 'an'],
    cooldown: 3,
    async execute(client, message, args) {
        if (!client.antinuke) client.antinuke = false;
        if (!client.antinukeWhitelist) client.antinukeWhitelist = {};
        await message.delete().catch(() => {});
        const param = args[0]?.toLowerCase();
        if (param === 'on' || param === 'true') {
            client.antinuke = true;
            await message.channel.send('🛡️ Anti-Nuke **enabled**').then(m => setTimeout(() => m.delete().catch(() => {}), 3000));
        } else if (param === 'off' || param === 'false') {
            client.antinuke = false;
            await message.channel.send('🛡️ Anti-Nuke **disabled**').then(m => setTimeout(() => m.delete().catch(() => {}), 3000));
        } else {
            const status = client.antinuke ? '✅ enabled' : '❌ disabled';
            await message.channel.send(`🛡️ Anti-Nuke is **${status}**`).then(m => setTimeout(() => m.delete().catch(() => {}), 4000));
        }
    }
};
