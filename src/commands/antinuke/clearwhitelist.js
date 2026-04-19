module.exports = {
    name: 'clearwhitelist',
    description: 'Clear the entire anti-nuke whitelist.',
    aliases: ['clearwl', 'wlclear'],
    cooldown: 3,
    async execute(client, message, args) {
        if (!client.antinukeWhitelist) client.antinukeWhitelist = {};
        await message.delete().catch(() => {});
        const guildId = message.guild?.id;
        if (guildId) client.antinukeWhitelist[guildId] = new Set();
        await message.channel.send('🗑️ Whitelist cleared.').then(m => setTimeout(() => m.delete().catch(() => {}), 3000));
    }
};
