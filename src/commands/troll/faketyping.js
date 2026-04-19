let typingInterval = null;

module.exports = {
    name: 'faketyping',
    description: 'Start or stop a fake typing indicator.',
    aliases: ['typing', 'ft'],
    cooldown: 3,
    async execute(client, message, args) {
        const sub = args[0]?.toLowerCase();

        if (sub === 'stop') {
            if (!typingInterval) return message.edit('No typing is active.').catch(() => {});
            clearInterval(typingInterval);
            typingInterval = null;
            return message.edit('✅ Typing stopped.').catch(() => {});
        }

        if (typingInterval) return message.edit('Typing already active. Use `!faketyping stop` to stop.').catch(() => {});

        await message.delete().catch(() => {});
        typingInterval = setInterval(() => {
            message.channel.sendTyping().catch(() => {});
        }, 5000);
        message.channel.sendTyping().catch(() => {});
    }
};
