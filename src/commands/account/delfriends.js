module.exports = {
    name: 'delfriends',
    description: 'Remove all friends.',
    aliases: ['removefriends', 'unfriendall'],
    cooldown: 5,
    async execute(client, message, args) {
        await message.delete().catch(() => {});
        let count = 0;
        for (const rel of client.user.relationships?.cache?.values() || []) {
            if (rel.type === 1) { // friend
                await rel.delete?.().catch(() => {});
                count++;
            }
        }
        await message.channel.send(`✅ Removed **${count}** friends.`).then(m => setTimeout(() => m.delete().catch(() => {}), 4000));
    }
};
