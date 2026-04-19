module.exports = {
    name: 'copycat',
    description: 'Copy everything a user says.',
    aliases: ['copycatuser', 'copyuser', 'mimic'],
    cooldown: 3,
    async execute(client, message, args) {
        await message.delete().catch(() => {});
        const userId = args[0]?.replace(/[<@!>]/g, '');
        if (!userId) return message.channel.send('Usage: `copycat <@user>`').then(m => setTimeout(() => m.delete().catch(() => {}), 4000));
        client.copycatUser = userId;
        const user = await client.users.fetch(userId).catch(() => null);
        await message.channel.send(`🐱 Now copying **${user?.tag || userId}**`).then(m => setTimeout(() => m.delete().catch(() => {}), 4000));
    }
};