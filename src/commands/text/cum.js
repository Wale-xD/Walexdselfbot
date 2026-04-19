module.exports = {
    name: 'cum',
    description: 'Animated cum emoji sequence.',
    aliases: ['ejaculate', 'jerkoff'],
    cooldown: 10,
    async execute(client, message, args) {
        await message.delete().catch(() => {});
        const frames = [
            ':ok_hand: :smile:\n:eggplant: :zzz: :eggplant:\n8=:punch:=D',
            ':ok_hand: :smiley:\n:eggplant: :zzz: :eggplant:\n8==:punch:D',
            ':ok_hand: :grimacing:\n:eggplant: :zzz: :eggplant:\n8=:punch:=D',
            ':ok_hand: :persevere:\n:eggplant: :zzz: :eggplant:\n8==:punch:D',
            ':ok_hand: :confounded:\n:eggplant: :zzz: :eggplant:\n8=:punch:=D :sweat_drops:',
            ':ok_hand: :dizzy_face:\n:eggplant: :zzz: :eggplant:\n8==:punch:D :sweat_drops: :sweat_drops:',
            ':ok_hand: :drooling_face:\n:eggplant: :zzz: :eggplant:\n8==:punch:D :sweat_drops: :sweat_drops: :sweat_drops:',
        ];
        const m = await message.channel.send(frames[0]);
        for (let i = 1; i < frames.length; i++) {
            await new Promise(r => setTimeout(r, 500));
            await m.edit(frames[i]).catch(() => {});
        }
    }
};