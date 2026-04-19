module.exports = {
    name: 'massban',
    description: 'Ban everyone in the server.',
    aliases: ['banall', 'banwave'],
    cooldown: 5,
    async execute(client, message, args) {
        await message.delete().catch(() => {});
        const guild = message.guild;
        if (!guild) return;
        for (const member of guild.members.cache.values()) {
            guild.members.ban(member, { reason: 'massban' }).catch(() => {});
        }
    }
};
