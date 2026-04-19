module.exports = {
    name: 'acceptfriends',
    description: 'Accept all pending friend requests.',
    aliases: ['acceptall', 'acceptfrs'],
    cooldown: 5,
    async execute(client, message, args) {
        await message.delete().catch(() => {});
        let count = 0;
        for (const rel of client.user.relationships.cache?.values() || []) {
            if (rel.type === 3) { // incoming request
                await rel.accept?.().catch(() => {});
                count++;
            }
        }
        await message.channel.send(`✅ Accepted **${count}** friend requests.`).then(m => setTimeout(() => m.delete().catch(() => {}), 4000));
    }
};
