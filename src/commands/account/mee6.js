module.exports = {
    name: 'mee6',
    description: 'Auto-send random messages every 60s to gain MEE6 XP. Usage: mee6 on/off',
    aliases: ['automee6', 'autolevel'],
    cooldown: 3,
    async execute(client, message, args) {
        await message.delete().catch(() => {});
        if (!client.mee6State) client.mee6State = { enabled: false, channelId: null, interval: null };

        const param = args[0]?.toLowerCase();
        const sentences = [
            'The quick brown fox jumps over the lazy dog.',
            'Discord is a great platform for communication.',
            'I love this server so much, everyone is great!',
            'What a wonderful day it is today!',
            'Anyone up for a game later tonight?',
            'Just hanging out and enjoying the chat.',
            'Today is a great day to be productive.',
            'Anyone want to play some games this evening?',
            'The weather outside is looking pretty nice.',
            'Just finished a really good book, anyone have recommendations?',
        ];

        if (param === 'on' || param === 'true') {
            if (client.mee6State.enabled) return message.channel.send('⚠️ MEE6 auto-leveler is already running.').then(m => setTimeout(() => m.delete().catch(() => {}), 4000));
            client.mee6State.enabled = true;
            client.mee6State.channelId = message.channel.id;
            client.mee6State.interval = setInterval(async () => {
                const ch = client.channels.cache.get(client.mee6State.channelId);
                if (!ch) return;
                const msg = await ch.send(sentences[Math.floor(Math.random() * sentences.length)]).catch(() => null);
                if (msg) setTimeout(() => msg.delete().catch(() => {}), 100);
            }, 60000);
            await message.channel.send(`✅ MEE6 auto-leveler **enabled** in <#${message.channel.id}>`).then(m => setTimeout(() => m.delete().catch(() => {}), 4000));

        } else if (param === 'off' || param === 'false') {
            if (client.mee6State.interval) clearInterval(client.mee6State.interval);
            client.mee6State.enabled = false;
            client.mee6State.channelId = null;
            await message.channel.send('✅ MEE6 auto-leveler **disabled**').then(m => setTimeout(() => m.delete().catch(() => {}), 4000));
        } else {
            const status = client.mee6State.enabled ? '✅ running' : '❌ off';
            await message.channel.send(`📊 MEE6 auto-leveler is **${status}**. Use \`on\` or \`off\`.`).then(m => setTimeout(() => m.delete().catch(() => {}), 5000));
        }
    }
};
