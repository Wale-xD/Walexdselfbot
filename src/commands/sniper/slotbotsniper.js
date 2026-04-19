const { toggle, get, init } = require('../../utils/sniperState');

module.exports = {
    name: 'slotbotsniper',
    description: 'Toggle the slotbot sniper.',
    aliases: ['slotsniper', 'slotbot'],
    async execute(client, message, args) {
        await init(client);
        await message.delete().catch(() => {});
        const param = args[0]?.toLowerCase();
        if (param === 'on') {
            await toggle(client, 'slotbot', true);
            return message.channel.send('🎰 SlotBot Sniper **enabled** — state saved.').then(m => setTimeout(() => m.delete().catch(() => {}), 3000));
        }
        if (param === 'off') {
            await toggle(client, 'slotbot', false);
            return message.channel.send('🎰 SlotBot Sniper **disabled** — state saved.').then(m => setTimeout(() => m.delete().catch(() => {}), 3000));
        }
        const status = get(client, 'slotbot') ? '✅ enabled' : '❌ disabled';
        message.channel.send(`🎰 SlotBot Sniper is **${status}**. Use \`on\` or \`off\`.`).then(m => setTimeout(() => m.delete().catch(() => {}), 4000));
    }
};
