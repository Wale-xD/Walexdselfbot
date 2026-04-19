const { toggle, get, init } = require('../../utils/sniperState');

module.exports = {
    name: 'invitesniper',
    description: 'Toggle the invite sniper.',
    aliases: ['isniper', 'autojoin'],
    async execute(client, message, args) {
        await init(client);
        await message.delete().catch(() => {});
        const param = args[0]?.toLowerCase();
        if (param === 'on') {
            await toggle(client, 'invite', true);
            process.env.INVITE_SNIPER = 'true';
            return message.channel.send('🔗 Invite Sniper **enabled** — state saved.').then(m => setTimeout(() => m.delete().catch(() => {}), 3000));
        }
        if (param === 'off') {
            await toggle(client, 'invite', false);
            process.env.INVITE_SNIPER = 'false';
            return message.channel.send('🔗 Invite Sniper **disabled** — state saved.').then(m => setTimeout(() => m.delete().catch(() => {}), 3000));
        }
        const status = get(client, 'invite') ? '✅ enabled' : '❌ disabled';
        message.channel.send(`🔗 Invite Sniper is **${status}**. Use \`on\` or \`off\`.`).then(m => setTimeout(() => m.delete().catch(() => {}), 4000));
    }
};
