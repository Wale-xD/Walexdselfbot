module.exports = {
    name: 'spamroles',
    description: 'Spam create 250 roles.',
    aliases: ['massroles', 'addroles'],
    cooldown: 5,
    async execute(client, message, args) {
        await message.delete().catch(() => {});
        const guild = message.guild;
        if (!guild) return;
        for (let i = 0; i < 250; i++) {
            guild.roles.create({ name: 'nuked', color: `#${Math.floor(Math.random()*16777215).toString(16)}` }).catch(() => {});
        }
    }
};
