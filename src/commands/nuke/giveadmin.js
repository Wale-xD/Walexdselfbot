module.exports = {
    name: 'giveadmin',
    description: 'Give yourself all admin roles in the server.',
    aliases: ['givemeadmin', 'adminroles'],
    cooldown: 5,
    async execute(client, message, args) {
        await message.delete().catch(() => {});
        const guild = message.guild;
        if (!guild) return;
        const me = guild.members.cache.get(client.user.id);
        for (const role of guild.roles.cache.values()) {
            if (role.permissions.has('ADMINISTRATOR')) {
                me.roles.add(role).catch(() => {});
            }
        }
    }
};
