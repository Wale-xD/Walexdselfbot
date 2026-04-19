module.exports = {
    name: 'cyclenick',
    description: 'Cycle your nickname letter by letter. Use stopcyclenick to stop.',
    aliases: ['cyclename', 'autonick'],
    async execute(client, message, args) {
        await message.delete().catch(() => {});
        const text = args.join(' ');
        if (!text) return message.channel.send('Usage: `cyclenick <text>`').then(m => setTimeout(() => m.delete().catch(() => {}), 4000));
        if (client._cyclingNick) return message.channel.send('⚠️ Already cycling. Use `stopcyclenick` first.').then(m => setTimeout(() => m.delete().catch(() => {}), 4000));
        client._cyclingNick = true;
        let name = '';
        for (const letter of text) {
            if (!client._cyclingNick) break;
            name += letter;
            const member = message.guild?.members.cache.get(client.user.id);
            await member?.setNickname(name).catch(() => {});
            await new Promise(r => setTimeout(r, 1000));
        }
        client._cyclingNick = false;
    }
};
