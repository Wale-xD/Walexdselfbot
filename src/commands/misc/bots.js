module.exports = {
    name: 'bots',
    description: 'List all bots in the server.',
    aliases: ['listbots', 'botlist'],
    async execute(client, message, args) {
        await message.delete().catch(() => {});
        if (!message.guild) return message.channel.send('❌ Must be used in a server.').then(m => setTimeout(() => m.delete().catch(() => {}), 4000));
        // Fetch full member list so cache is populated
        await message.guild.members.fetch().catch(() => {});
        const bots = message.guild.members.cache.filter(m => m.user.bot);
        if (!bots.size) return message.channel.send('❌ No bots found.').then(m => setTimeout(() => m.delete().catch(() => {}), 4000));
        const list = [...bots.values()].map(b => `**${b.user.tag}** (\`${b.user.id}\`)`).join('\n');
        // Split if too long
        const chunks = [];
        let current = `🤖 **Bots in ${message.guild.name} (${bots.size}):**\n`;
        for (const line of list.split('\n')) {
            if ((current + '\n' + line).length > 1900) {
                chunks.push(current);
                current = line;
            } else {
                current += '\n' + line;
            }
        }
        chunks.push(current);
        for (const chunk of chunks) await message.channel.send(chunk);
    }
};
