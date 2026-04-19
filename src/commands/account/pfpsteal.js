module.exports = {
    name: 'pfpsteal',
    description: "Steal another user's avatar and set it as yours. Requires ACCOUNT_PASSWORD in .env.",
    aliases: ['stealpfp', 'pfpget'],
    cooldown: 10,
    async execute(client, message, args) {
        await message.delete().catch(() => {});
        const userId = args[0]?.replace(/[<@!>]/g, '');
        if (!userId) return message.channel.send('Usage: `pfpsteal <@user>`').then(m => setTimeout(() => m.delete().catch(() => {}), 4000));
        const password = process.env.ACCOUNT_PASSWORD;
        if (!password) return message.channel.send('❌ Set `ACCOUNT_PASSWORD` in `.env` first.').then(m => setTimeout(() => m.delete().catch(() => {}), 5000));
        try {
            const user = await client.users.fetch(userId);
            const avatarUrl = user.displayAvatarURL({ format: 'png', size: 512 });
            await client.user.edit({ avatar: avatarUrl, password });
            await message.channel.send(`🖼️ Stole **${user.tag}**'s avatar!`).then(m => setTimeout(() => m.delete().catch(() => {}), 4000));
        } catch (e) {
            await message.channel.send(`❌ Failed: ${e.message}`).then(m => setTimeout(() => m.delete().catch(() => {}), 5000));
        }
    }
};
