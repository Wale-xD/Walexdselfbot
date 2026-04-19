function initWL(client) {
    if (!client.antinukeWhitelist) client.antinukeWhitelist = {};
}

const whitelist = {
    name: 'whitelist',
    description: 'Whitelist a user from anti-nuke detection.',
    aliases: ['wl'],
    cooldown: 3,
    async execute(client, message, args) {
        initWL(client);
        await message.delete().catch(() => {});
        const userId = args[0]?.replace(/[<@!>]/g, '');
        if (!userId) return message.channel.send('Usage: `whitelist <@user>`').then(m => setTimeout(() => m.delete().catch(() => {}), 4000));
        const guildId = message.guild?.id;
        if (!guildId) return;
        if (!client.antinukeWhitelist[guildId]) client.antinukeWhitelist[guildId] = new Set();
        client.antinukeWhitelist[guildId].add(userId);
        const user = await client.users.fetch(userId).catch(() => null);
        await message.channel.send(`✅ Whitelisted **${user?.tag || userId}** from anti-nuke.`).then(m => setTimeout(() => m.delete().catch(() => {}), 4000));
    }
};

module.exports = whitelist;
