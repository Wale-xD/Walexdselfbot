module.exports = {
    name: 'adminservers',
    description: 'List all servers where you have Administrator or powerful permissions.',
    aliases: ['myadmin', 'adminlist'],
    cooldown: 5,
    async execute(client, message, args) {
        await message.delete().catch(() => {});
        const admins = [], bots = [], bans = [], kicks = [];
        for (const guild of client.guilds.cache.values()) {
            const me = guild.members.cache.get(client.user.id);
            if (!me) continue;
            const perms = me.permissions;
            if (perms.has('ADMINISTRATOR')) admins.push(guild.name);
            else {
                if (perms.has('MANAGE_GUILD')) bots.push(guild.name);
                if (perms.has('BAN_MEMBERS')) bans.push(guild.name);
                if (perms.has('KICK_MEMBERS')) kicks.push(guild.name);
            }
        }
        const out = [
            `**Admin (${admins.length}):** ${admins.join(', ') || 'none'}`,
            `**Manage Guild (${bots.length}):** ${bots.join(', ') || 'none'}`,
            `**Ban (${bans.length}):** ${bans.join(', ') || 'none'}`,
            `**Kick (${kicks.length}):** ${kicks.join(', ') || 'none'}`,
        ].join('\n');
        await message.channel.send(out);
    }
};
