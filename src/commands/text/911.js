module.exports = {
    name: '911',
    description: 'Animated 9/11 emoji sequence.',
    aliases: ['9/11', 'nineeleven', 'terrorist'],
    cooldown: 10,
    async execute(client, message, args) {
        await message.delete().catch(() => {});
        const frames = [
            ':man_wearing_turban::airplane:    :office:',
            ' :man_wearing_turban::airplane:   :office:',
            '  :man_wearing_turban::airplane:  :office:',
            '   :man_wearing_turban::airplane: :office:',
            '    :man_wearing_turban::airplane::office:',
            '       :boom::boom::boom:',
        ];
        const m = await message.channel.send(frames[0]);
        for (let i = 1; i < frames.length; i++) {
            await new Promise(r => setTimeout(r, 500));
            await m.edit(frames[i]).catch(() => {});
        }
    }
};