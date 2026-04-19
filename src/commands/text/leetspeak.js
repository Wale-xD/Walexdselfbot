module.exports = {
    name: 'leetspeak',
    description: 'Convert text to 1337 speak.',
    aliases: ['1337', 'leet', '1337speak'],
    cooldown: 3,
    async execute(client, message, args) {
        await message.delete().catch(() => {});
        const text = args.join(' ');
        if (!text) return message.channel.send('Usage: `leetspeak <text>`').then(m => setTimeout(() => m.delete().catch(() => {}), 4000));
        const converted = text.replace(/a/gi,'4').replace(/e/gi,'3').replace(/i/gi,'!').replace(/o/gi,'0').replace(/u/gi,'|_|');
        await message.channel.send(converted);
    }
};