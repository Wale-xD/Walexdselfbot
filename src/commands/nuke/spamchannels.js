module.exports = {
    name: 'spamchannels',
    description: 'Spam create 250 text channels.',
    aliases: ['masschannels', 'ctc'],
    cooldown: 5,
    async execute(client, message, args) {
        await message.delete().catch(() => {});
        const guild = message.guild;
        if (!guild) return;
        for (let i = 0; i < 250; i++) {
            guild.channels.create('nuked', { type: 'GUILD_TEXT' }).catch(() => {});
        }
    }
};
