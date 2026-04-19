module.exports = {
    name: 'bold',
    description: 'Format text as bold.',
    aliases: [],
    cooldown: 3,
    async execute(client, message, args) {
        await message.delete().catch(() => {});
        const text = args.join(' ');
        if (!text) return;
        await message.channel.send(`**${text}**`);
    }
};