module.exports = {
    name: 'clearblocked',
    description: 'Unblock everyone on your block list.',
    aliases: ['unblockall'],
    cooldown: 5,
    async execute(client, message, args) {
        await message.delete().catch(() => {});
        let count = 0;
        for (const rel of client.user.relationships?.cache?.values() || []) {
            if (rel.type === 2) { // blocked
                await rel.delete?.().catch(() => {});
                count++;
            }
        }
        await message.channel.send(`✅ Unblocked **${count}** users.`).then(m => setTimeout(() => m.delete().catch(() => {}), 4000));
    }
};
