const { toggle, get, init } = require('../../utils/sniperState');

module.exports = {
    name: 'giveawaysniper',
    description: 'Toggle the auto giveaway sniper.',
    aliases: ['gsniper', 'autogiveaway', 'giveaway'],
    async execute(client, message, args) {
        await init(client);
        await message.delete().catch(() => {});
        const param = args[0]?.toLowerCase();
        if (param === 'on') {
            await toggle(client, 'giveaway', true);
            return message.channel.send('🎉 Giveaway Sniper **enabled** — state saved.').then(m => setTimeout(() => m.delete().catch(() => {}), 3000));
        }
        if (param === 'off') {
            await toggle(client, 'giveaway', false);
            return message.channel.send('🎉 Giveaway Sniper **disabled** — state saved.').then(m => setTimeout(() => m.delete().catch(() => {}), 3000));
        }
        const status = get(client, 'giveaway') ? '✅ enabled' : '❌ disabled';
        message.channel.send(`🎉 Giveaway Sniper is **${status}**. Use \`on\` or \`off\`.`).then(m => setTimeout(() => m.delete().catch(() => {}), 4000));
    }
};
