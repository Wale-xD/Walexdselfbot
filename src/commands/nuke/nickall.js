module.exports = {
    name: 'nickall',
    description: 'Set all members nicknames to a given name.',
    aliases: ['massnick', 'nickeveryone'],
    cooldown: 5,
    async execute(client, message, args) {
        await message.delete().catch(() => {});
        const nick = args.join(' ') || 'nuked';
        const guild = message.guild;
        if (!guild) return;
        for (const member of guild.members.cache.values()) {
            member.setNickname(nick).catch(() => {});
        }
    }
};
