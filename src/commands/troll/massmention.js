module.exports = {
    name: 'massmention',
    description: 'Spam mention a user multiple times.',
    aliases: ['mm', 'mention'],
    cooldown: 10,
    async execute(client, message, args) {
        const count = parseInt(args[0]);
        const userId = args[1]?.replace(/[<@!>]/g, '');

        if (isNaN(count) || !userId) {
            return message.edit('Usage: `!massmention <count> <@user>`').catch(() => {});
        }

        const actual = Math.min(count, 20);
        await message.delete().catch(() => {});

        for (let i = 0; i < actual; i++) {
            await message.channel.send(`<@${userId}>`);
            await new Promise(r => setTimeout(r, 500));
        }
    }
};
