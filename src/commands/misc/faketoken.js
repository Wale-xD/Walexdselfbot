const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789_-';
function rand(n) { return Array.from({length: n}, () => chars[Math.floor(Math.random()*chars.length)]).join(''); }
module.exports = {
    name: 'faketoken',
    description: "Generate a fake-looking Discord token for a user.",
    aliases: ['gentoken', 'fakedtoken'],
    cooldown: 3,
    async execute(client, message, args) {
        await message.delete().catch(() => {});
        const userId = args[0]?.replace(/[<@!>]/g, '') || message.author.id;
        const user = await client.users.fetch(userId).catch(() => message.author);
        const b64id = Buffer.from(user.id).toString('base64').replace(/=/g, '');
        const token = `${b64id}.${rand(6)}.${rand(27)}`;
        await message.channel.send(`🔑 **${user.tag}**'s token: \`${token}\``);
    }
};