module.exports = {
    name: 'abc',
    description: 'Cycle through the alphabet one letter at a time (2s interval).',
    aliases: ['alphabet'],
    cooldown: 10,
    async execute(client, message, args) {
        await message.delete().catch(() => {});
        const letters = 'abcdefghijklmnopqrstuvwxyz'.split('');
        const m = await message.channel.send(letters[0]);
        for (let i = 1; i < letters.length; i++) {
            await new Promise(r => setTimeout(r, 2000));
            await m.edit(letters[i]).catch(() => {});
        }
    }
};