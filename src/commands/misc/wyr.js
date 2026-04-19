const https = require('https');
module.exports = {
    name: 'wyr',
    description: 'Get a random Would You Rather question.',
    aliases: ['wouldyourather', 'wyrq'],
    cooldown: 5,
    async execute(client, message, args) {
        await message.delete().catch(() => {});
        // Using a simple static list since the website scrape is unreliable
        const questions = [
            ['Be able to fly', 'Be invisible'],
            ['Always be too hot', 'Always be too cold'],
            ['Have no internet for a year', 'Have no phone for a year'],
            ['Be a famous actor', 'Be a famous musician'],
            ['Live in the past', 'Live in the future'],
            ['Have unlimited money', 'Have unlimited time'],
            ['Speak all languages', 'Play all instruments'],
            ['Never sleep', 'Never eat'],
        ];
        const [a, b] = questions[Math.floor(Math.random() * questions.length)];
        const m = await message.channel.send(`🤔 **Would You Rather...**\n🅰️ ${a}\n\n**or**\n\n🅱️ ${b}`);
        await m.react('🅰️').catch(() => {});
        await m.react('🅱️').catch(() => {});
    }
};