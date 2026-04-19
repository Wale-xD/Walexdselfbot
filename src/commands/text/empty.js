module.exports = {
    name: 'empty',
    description: 'Send an invisible/empty message.',
    aliases: ['invisible', 'blank'],
    cooldown: 3,
    async execute(client, message, args) {
        await message.delete().catch(() => {});
        await message.channel.send('\u00ad');
    }
};