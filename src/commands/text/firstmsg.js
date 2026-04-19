module.exports = {
    name: 'firstmsg',
    description: 'Jump to the first message in this channel.',
    aliases: ['fm', 'firstmessage'],
    cooldown: 5,
    async execute(client, message, args) {
        await message.delete().catch(() => {});
        const channel = message.channel;
        const first = (await channel.messages.fetch({ limit: 1, after: '0' })).first();
        if (!first) return message.channel.send('❌ Could not fetch first message.').then(m => setTimeout(() => m.delete().catch(() => {}), 4000));
        await message.channel.send(`📌 **First message:** [Jump](${first.url})\n**${first.author.tag}:** ${first.content || '*[no content]*'}`);
    }
};