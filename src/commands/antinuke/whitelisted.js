module.exports = {
    name: 'whitelisted',
    description: 'Show all whitelisted users in this server.',
    aliases: ['wld', 'wlist'],
    cooldown: 3,
    async execute(client, message, args) {
        if (!client.antinukeWhitelist) client.antinukeWhitelist = {};
        await message.delete().catch(() => {});
        const guildId = message.guild?.id;
        const wl = client.antinukeWhitelist[guildId];
        if (!wl || wl.size === 0) {
            return message.channel.send('📋 Whitelist is empty.').then(m => setTimeout(() => m.delete().catch(() => {}), 4000));
        }
        const entries = [...wl];
        const tags = await Promise.all(entries.map(id => client.users.fetch(id).then(u => `**${u.tag}** (${id})`).catch(() => `Unknown (${id})`)));
        await message.channel.send(`📋 **Whitelisted Users:**\n${tags.join('\n')}`);
    }
};
