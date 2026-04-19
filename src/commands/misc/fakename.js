module.exports = {
    name: 'fakename',
    description: 'Generate a fake name by combining two members names.',
    aliases: ['genname', 'randomname'],
    cooldown: 3,
    async execute(client, message, args) {
        await message.delete().catch(() => {});
        const members = [...(message.guild?.members.cache.values() || [])];
        if (members.length < 2) return message.channel.send('❌ Not enough members.').then(m => setTimeout(() => m.delete().catch(() => {}), 4000));
        const [a, b] = [members[Math.floor(Math.random()*members.length)], members[Math.floor(Math.random()*members.length)]];
        const name1 = a.displayName, name2 = b.displayName;
        const fake = name2.slice(0, Math.floor(name2.length / 2)) + name1.slice(Math.floor(name1.length / 2));
        await message.channel.send(fake);
    }
};