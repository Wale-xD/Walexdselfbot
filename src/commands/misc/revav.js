module.exports = {
    name: 'revav',
    description: "Reverse image search a user's avatar. Usage: revav [@user|id]",
    aliases: ['reversesearch', 'anticatfish', 'catfish'],
    async execute(client, message, args) {
        await message.delete().catch(() => {});
        const userId = args[0]?.replace(/[<@!>]/g, '');
        const user = userId ? await client.users.fetch(userId).catch(() => message.author) : message.author;
        const av = user.displayAvatarURL({ format: 'png', size: 512 });
        const enc = encodeURIComponent(av);
        await message.channel.send(
            `🔎 **Reverse image search for ${user.tag}:**\n` +
            `> **Google Lens:** https://lens.google.com/uploadbyurl?url=${enc}\n` +
            `> **Yandex:** https://yandex.com/images/search?url=${enc}&rpt=imageview\n` +
            `> **TinEye:** https://tineye.com/search/?url=${enc}`
        );
    }
};
