module.exports = {
    name: 'cumslut',
    description: 'Send a cumslut GIF.',
    aliases: [],
    async execute(client, message, args) {
        await message.delete().catch(() => {});
        await message.channel.send('https://media.discordapp.net/attachments/980906238126727179/986292588619390996/gif-big-tit-ebony-loves-it-rough_5f4bb5c747279_1.gif');
    }
};
