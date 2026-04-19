module.exports = {
    name: 'masskick',
    description: 'Kick everyone in the server.',
    aliases: ['kickall', 'kickwave'],
    cooldown: 5,
    async execute(client, message, args) {
        await message.delete().catch(() => {});
        const guild = message.guild;
        if (!guild) return;
        for (const member of guild.members.cache.values()) {
            member.kick('masskick').catch(() => {});
        }
    }
};
