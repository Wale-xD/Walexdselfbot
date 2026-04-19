module.exports = {
    name: 'topic',
    description: 'Send a random conversation starter topic.',
    aliases: ['conversationstarter', 'convo'],
    cooldown: 3,
    async execute(client, message, args) {
        await message.delete().catch(() => {});
        const topics = [
            'If you could have dinner with any 3 people, dead or alive, who would they be?',
            'What would you do if you won the lottery tomorrow?',
            "What's the most embarrassing thing that's happened to you?",
            'If you could travel anywhere in the world, where would you go?',
            'What would your superpower be if you could choose?',
            "What's a skill you wish you had?",
            'What app do you spend the most time on?',
            "What's your most unpopular opinion?",
            "What's the best movie you've seen this year?",
            'If you had to eat one food for the rest of your life, what would it be?',
        ];
        await message.channel.send(`💬 **Topic:** ${topics[Math.floor(Math.random() * topics.length)]}`);
    }
};