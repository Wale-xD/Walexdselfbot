module.exports = {
    name: 'giveawayrules',
    description: 'Set per-server giveaway blacklist/whitelist keywords.',
    aliases: ['gwrules', 'gwnofilteer', 'gwfilter'],
    cooldown: 3,
    async execute(client, message, args) {
        await message.delete().catch(() => {});
        if (!client.giveawayRules) client.giveawayRules = {};

        const sub = args[0]?.toLowerCase();
        const guildId = message.guild?.id;
        if (!guildId) return message.channel.send('❌ Must be in a server.').then(m => setTimeout(() => m.delete().catch(() => {}), 4000));

        if (!client.giveawayRules[guildId]) client.giveawayRules[guildId] = { blacklist: [], whitelist: [] };
        const rules = client.giveawayRules[guildId];

        if (sub === 'blacklist') {
            const kw = args.slice(1).join(' ');
            if (!kw) return message.channel.send('Usage: `giveawayrules blacklist <keyword>`').then(m => setTimeout(() => m.delete().catch(() => {}), 4000));
            rules.blacklist.push(kw.toLowerCase());
            await message.channel.send(`🚫 Added \`${kw}\` to **blacklist** for this server.`).then(m => setTimeout(() => m.delete().catch(() => {}), 5000));

        } else if (sub === 'whitelist') {
            const kw = args.slice(1).join(' ');
            if (!kw) return message.channel.send('Usage: `giveawayrules whitelist <keyword>`').then(m => setTimeout(() => m.delete().catch(() => {}), 4000));
            rules.whitelist.push(kw.toLowerCase());
            await message.channel.send(`✅ Added \`${kw}\` to **whitelist** for this server.`).then(m => setTimeout(() => m.delete().catch(() => {}), 5000));

        } else if (sub === 'clear') {
            client.giveawayRules[guildId] = { blacklist: [], whitelist: [] };
            await message.channel.send('🗑️ Cleared giveaway rules for this server.').then(m => setTimeout(() => m.delete().catch(() => {}), 4000));

        } else if (sub === 'list' || !sub) {
            const bl = rules.blacklist.join(', ') || 'none';
            const wl = rules.whitelist.join(', ') || 'none';
            await message.channel.send(`📋 **Giveaway Rules for ${message.guild.name}:**\n🚫 **Blacklist:** ${bl}\n✅ **Whitelist:** ${wl}`);

        } else {
            await message.channel.send('Usage: `giveawayrules <blacklist|whitelist|clear|list> [keyword]`').then(m => setTimeout(() => m.delete().catch(() => {}), 5000));
        }
    }
};
