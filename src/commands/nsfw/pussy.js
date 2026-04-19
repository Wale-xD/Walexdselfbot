module.exports = {
    name: 'pussy',
    description: 'Send a pussy GIF.',
    aliases: [],
    async execute(client, message, args) {
        await message.delete().catch(() => {});
        await message.channel.send('https://api-cdn.rule34.xxx/images/6411/3d37ad26822a2d932bdd3803c9db7e1ce67c8b15.gif');
    }
};
