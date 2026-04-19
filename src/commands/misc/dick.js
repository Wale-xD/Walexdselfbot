module.exports = {
    name: 'dick',
    description: "Generate a random dick size for a user.",
    aliases: ['dong', 'penis', 'dicksize'],
    cooldown: 3,
    async execute(client, message, args) {
        await message.delete().catch(() => {});
        const userId = args[0]?.replace(/[<@!>]/g, '');
        const user = userId ? await client.users.fetch(userId).catch(() => message.author) : message.author;
        const size = Math.floor(Math.random() * 15) + 1;
        await message.channel.send(`${user.tag}'s 🍆 size:\n8${'='.repeat(size)}D`);
    }
};