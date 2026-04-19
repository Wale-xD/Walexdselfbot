const { toggle, get, init } = require('../../utils/sniperState');

module.exports = {
    name: 'nitrosniper',
    description: 'Toggle the auto nitro sniper on or off.',
    aliases: ['nsniper', 'autonitro'],
    async execute(client, message, args) {
        await init(client);
        await message.delete().catch(() => {});
        const param = args[0]?.toLowerCase();
        if (param === 'on') {
            await toggle(client, 'nitro', true);
            return message.channel.send('🎁 Nitro Sniper **enabled** — state saved.').then(m => setTimeout(() => m.delete().catch(() => {}), 3000));
        }
        if (param === 'off') {
            await toggle(client, 'nitro', false);
            return message.channel.send('🎁 Nitro Sniper **disabled** — state saved.').then(m => setTimeout(() => m.delete().catch(() => {}), 3000));
        }
        const status = get(client, 'nitro') ? '✅ enabled' : '❌ disabled';
        message.channel.send(`🎁 Nitro Sniper is **${status}**. Use \`on\` or \`off\`.`).then(m => setTimeout(() => m.delete().catch(() => {}), 4000));
    }
};
