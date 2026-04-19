module.exports = {
    name: 'leavegc',
    description: 'Leave the current group chat.',
    aliases: ['gcleave', 'leavegroupchat'],
    cooldown: 3,
    async execute(client, message, args) {
        await message.delete().catch(() => {});
        if (message.channel.type !== 'GROUP_DM') {
            return message.channel.send('❌ You must be in a group chat.').then(m => setTimeout(() => m.delete().catch(() => {}), 4000));
        }
        await message.channel.leave?.().catch(() => {});
    }
};
