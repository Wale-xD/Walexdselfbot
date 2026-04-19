module.exports = {
    name: 'tts',
    description: 'Send a message with Discord built-in TTS.',
    aliases: ['texttospeech'],
    cooldown: 5,
    async execute(client, message, args) {
        await message.delete().catch(() => {});
        const text = args.join(' ');
        if (!text) return message.channel.send('Usage: `tts <message>`').then(m => setTimeout(() => m.delete().catch(() => {}), 4000));
        await message.channel.send(text, { tts: true });
    }
};