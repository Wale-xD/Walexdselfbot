const https = require('https');

module.exports = {
    name: 'setpfp',
    description: 'Set your avatar from a URL. Requires ACCOUNT_PASSWORD in .env.',
    aliases: ['changepfp', 'pfpset'],
    cooldown: 10,
    async execute(client, message, args) {
        await message.delete().catch(() => {});
        const url = args[0];
        if (!url) return message.channel.send('Usage: `setpfp <image url>`').then(m => setTimeout(() => m.delete().catch(() => {}), 4000));
        const password = process.env.ACCOUNT_PASSWORD;
        if (!password) return message.channel.send('❌ Set `ACCOUNT_PASSWORD` in `.env` first.').then(m => setTimeout(() => m.delete().catch(() => {}), 5000));
        try {
            await client.user.edit({ avatar: url, password });
            await message.channel.send('🖼️ Avatar updated!').then(m => setTimeout(() => m.delete().catch(() => {}), 3000));
        } catch (e) {
            await message.channel.send(`❌ Failed: ${e.message}`).then(m => setTimeout(() => m.delete().catch(() => {}), 5000));
        }
    }
};
