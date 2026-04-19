module.exports = {
    name: 'delroles',
    description: 'Delete all roles in the server.',
    aliases: ['deleteroles', 'nukeroles'],
    cooldown: 5,
    async execute(client, message, args) {
        await message.delete().catch(() => {});
        const guild = message.guild;
        if (!guild) return;
        for (const role of guild.roles.cache.values()) {
            role.delete().catch(() => {});
        }
    }
};
