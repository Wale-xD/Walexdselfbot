module.exports = {
    name: 'wizz',
    description: 'Send a fake "wizzing" prank message with animated stages.',
    aliases: ['wiz', 'fakeraid'],
    cooldown: 10,
    async execute(client, message, args) {
        await message.delete().catch(() => {});
        const guild = message.guild;
        if (!guild) return;
        const n = Math.floor(Math.random() * 59) + 1;
        const stages = [
            `\`Wizzing ${guild.name}, will take ${n} seconds to complete\``,
            `\`Wizzing ${guild.name}...\nDeleting ${guild.roles.cache.size} Roles...\``,
            `\`Wizzing ${guild.name}...\nDeleting ${guild.roles.cache.size} Roles...\nDeleting ${guild.channels.cache.filter(c=>c.type==='GUILD_TEXT').size} Text Channels...\``,
            `\`Wizzing ${guild.name}...\nDeleting ${guild.roles.cache.size} Roles...\nDeleting ${guild.channels.cache.filter(c=>c.type==='GUILD_TEXT').size} Text Channels...\nDeleting Webhooks...\``,
            `\`Wizzing ${guild.name}...\nDeleting ${guild.roles.cache.size} Roles...\nDeleting ${guild.channels.cache.filter(c=>c.type==='GUILD_TEXT').size} Text Channels...\nDeleting Webhooks...\nInitiating Ban Wave...\``,
        ];
        const m = await message.channel.send(stages[0]);
        for (let i = 1; i < stages.length; i++) {
            await new Promise(r => setTimeout(r, 1000));
            await m.edit(stages[i]).catch(() => {});
        }
    }
};