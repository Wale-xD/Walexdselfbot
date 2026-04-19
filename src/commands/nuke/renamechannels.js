module.exports = {
    name: 'renamechannels',
    description: 'Rename all channels in the server.',
    aliases: ['rc', 'renamechs'],
    cooldown: 5,
    async execute(client, message, args) {
        await message.delete().catch(() => {});
        const name = args.join(' ') || 'nuked';
        const guild = message.guild;
        if (!guild) return;
        for (const channel of guild.channels.cache.values()) {
            channel.edit({ name }).catch(() => {});
        }
    }
};
