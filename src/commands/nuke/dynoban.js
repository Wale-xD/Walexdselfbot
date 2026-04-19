module.exports = {
    name: 'dynoban',
    description: 'Mass ban using Dyno bot commands (?ban) one member at a time.',
    aliases: ['dyno'],
    cooldown: 5,
    async execute(client, message, args) {
        await message.delete().catch(() => {});
        const guild = message.guild;
        if (!guild) return;
        for (const member of guild.members.cache.values()) {
            const msg = await message.channel.send(`?ban <@${member.id}>`);
            await msg.delete().catch(() => {});
            await new Promise(r => setTimeout(r, 1500));
        }
    }
};
