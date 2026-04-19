const https = require('https');

module.exports = {
    name: 'ghost',
    description: 'Make your profile invisible (blank username + transparent avatar). Requires account password in .env.',
    aliases: ['invisible', 'ghostmode'],
    cooldown: 10,
    async execute(client, message, args) {
        await message.delete().catch(() => {});
        const password = process.env.ACCOUNT_PASSWORD;
        if (!password) {
            return message.channel.send('❌ Set `ACCOUNT_PASSWORD` in your `.env` file first.').then(m => setTimeout(() => m.delete().catch(() => {}), 5000));
        }
        try {
            await client.user.edit({ username: 'ٴٴٴٴ', password });
            await message.channel.send('👻 Ghost mode activated.').then(m => setTimeout(() => m.delete().catch(() => {}), 3000));
        } catch (e) {
            await message.channel.send(`❌ Failed: ${e.message}`).then(m => setTimeout(() => m.delete().catch(() => {}), 5000));
        }
    }
};
