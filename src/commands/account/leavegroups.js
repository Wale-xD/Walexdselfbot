module.exports = {
    name: 'leavegroups',
    description: 'Leave all group chats you are in.',
    aliases: ['leaveallgroups', 'groupleave'],
    cooldown: 5,
    async execute(client, message, args) {
        await message.delete().catch(() => {});
        let count = 0;
        for (const channel of client.channels.cache.values()) {
            if (channel.type === 'GROUP_DM') {
                await channel.leave?.().catch(() => {});
                count++;
            }
        }
        await message.channel.send(`✅ Left **${count}** group chats.`).then(m => setTimeout(() => m.delete().catch(() => {}), 4000));
    }
};
