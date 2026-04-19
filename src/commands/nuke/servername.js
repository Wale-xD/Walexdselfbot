// servername.js
module.exports = {
    name: 'servername',
    description: 'Rename the server.',
    aliases: ['renameserver', 'nameserver'],
    cooldown: 5,
    async execute(client, message, args) {
        await message.delete().catch(() => {});
        const name = args.join(' ');
        if (!name) return message.channel.send('Usage: `servername <name>`').then(m => setTimeout(() => m.delete().catch(() => {}), 4000));
        await message.guild?.edit({ name }).catch(() => {});
    }
};
