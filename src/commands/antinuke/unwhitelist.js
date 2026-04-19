module.exports = {
    name: 'unwhitelist',
    description: 'Remove a user from the anti-nuke whitelist.',
    aliases: ['uwl'],
    cooldown: 3,
    async execute(client, message, args) {
        if (!client.antinukeWhitelist) client.antinukeWhitelist = {};
        await message.delete().catch(() => {});
        const userId = args[0]?.replace(/[<@!>]/g, '');
        if (!userId) return message.channel.send('Usage: `unwhitelist <@user>`').then(m => setTimeout(() => m.delete().catch(() => {}), 4000));
        const guildId = message.guild?.id;
        if (!guildId) return;
        if (client.antinukeWhitelist[guildId]) {
            client.antinukeWhitelist[guildId].delete(userId);
        }
        const user = await client.users.fetch(userId).catch(() => null);
        await message.channel.send(`✅ Removed **${user?.tag || userId}** from whitelist.`).then(m => setTimeout(() => m.delete().catch(() => {}), 4000));
    }
};
