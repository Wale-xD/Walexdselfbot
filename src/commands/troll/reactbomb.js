module.exports = {
    name: 'reactbomb',
    description: 'Add many emoji reactions to a message.',
    aliases: ['rb', 'reactionbomb'],
    cooldown: 10,
    async execute(client, message, args) {
        const messageId = args[0];
        if (!messageId) return message.edit('Usage: `!reactbomb <messageID>`').catch(() => {});

        const emojis = ['😀','😂','🥰','😎','🤯','🔥','💯','👑','🎉','✨','💀','👀','🫡','🤝','💪','🎯','🏆','⚡','🌟','❤️'];

        try {
            const target = await message.channel.messages.fetch(messageId);
            if (!target) return message.edit('Message not found.').catch(() => {});

            await message.delete().catch(() => {});
            for (const emoji of emojis) {
                await target.react(emoji).catch(() => {});
                await new Promise(r => setTimeout(r, 300));
            }
        } catch (e) {
            await message.edit(`❌ Could not find message: ${e.message}`).catch(() => {});
        }
    }
};
