module.exports = {
    name: 'getroles',
    description: 'List all roles in the server.',
    aliases: ['roles', 'listroles', 'rolelist'],
    cooldown: 3,
    async execute(client, message, args) {
        await message.delete().catch(() => {});
        const roles = [...(message.guild?.roles.cache.values() || [])].sort((a,b) => b.position - a.position);
        if (!roles.length) return message.channel.send('❌ No roles.').then(m => setTimeout(() => m.delete().catch(() => {}), 4000));
        const list = roles.map(r => r.name === '@everyone' ? '@​everyone' : r.name).join('\n');
        await message.channel.send(`🎭 **Roles (${roles.length}):**\n${list.slice(0, 1900)}`);
    }
};