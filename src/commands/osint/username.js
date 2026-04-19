const https = require('https');

function checkUrl(url) {
    return new Promise((resolve) => {
        try {
            const req = https.get(url, { headers: { 'User-Agent': 'Mozilla/5.0' }, timeout: 5000 }, (res) => {
                resolve(res.statusCode);
                res.resume();
            });
            req.on('error', () => resolve(0));
            req.setTimeout(5000, () => { req.destroy(); resolve(0); });
        } catch (e) { resolve(0); }
    });
}

module.exports = {
    name: 'username',
    description: 'Search a username across 40+ platforms.',
    aliases: ['usersearch', 'finduser'],
    cooldown: 15,
    async execute(client, message, args) {
        if (!args.length) return message.edit('Usage: `!username <username>`').catch(() => {});
        const username = args[0];
        await message.edit(`🔍 Searching for **${username}** across platforms...`).catch(() => {});

        const platforms = [
            { name: 'Twitter/X', url: `https://twitter.com/${username}` },
            { name: 'Instagram', url: `https://www.instagram.com/${username}` },
            { name: 'TikTok', url: `https://www.tiktok.com/@${username}` },
            { name: 'GitHub', url: `https://github.com/${username}` },
            { name: 'Reddit', url: `https://www.reddit.com/user/${username}` },
            { name: 'YouTube', url: `https://www.youtube.com/@${username}` },
            { name: 'Twitch', url: `https://www.twitch.tv/${username}` },
            { name: 'Pinterest', url: `https://www.pinterest.com/${username}` },
            { name: 'Snapchat', url: `https://www.snapchat.com/add/${username}` },
            { name: 'Steam', url: `https://steamcommunity.com/id/${username}` },
            { name: 'Roblox', url: `https://www.roblox.com/user.aspx?username=${username}` },
            { name: 'Spotify', url: `https://open.spotify.com/user/${username}` },
            { name: 'SoundCloud', url: `https://soundcloud.com/${username}` },
            { name: 'Telegram', url: `https://t.me/${username}` },
            { name: 'Medium', url: `https://medium.com/@${username}` },
            { name: 'DeviantArt', url: `https://www.deviantart.com/${username}` },
            { name: 'Linktree', url: `https://linktr.ee/${username}` },
            { name: 'Patreon', url: `https://www.patreon.com/${username}` },
            { name: 'GitLab', url: `https://gitlab.com/${username}` },
            { name: 'CodePen', url: `https://codepen.io/${username}` },
            { name: 'Replit', url: `https://replit.com/@${username}` },
            { name: 'Behance', url: `https://www.behance.net/${username}` },
            { name: 'Dribbble', url: `https://dribbble.com/${username}` },
            { name: 'Tumblr', url: `https://${username}.tumblr.com` },
            { name: 'Substack', url: `https://${username}.substack.com` },
            { name: 'Keybase', url: `https://keybase.io/${username}` },
            { name: 'VK', url: `https://vk.com/${username}` },
            { name: 'Quora', url: `https://www.quora.com/profile/${username}` },
            { name: 'NameMC', url: `https://namemc.com/profile/${username}` },
            { name: 'Chess.com', url: `https://www.chess.com/member/${username}` },
        ];

        const results = await Promise.all(platforms.map(async (p) => {
            const code = await checkUrl(p.url);
            return { ...p, found: code === 200 };
        }));

        const found = results.filter(r => r.found);
        const notFound = results.filter(r => !r.found);

        let msg = `**🔍 Username Search: ${username}**\n`;
        msg += `Checked ${platforms.length} platforms • Found on **${found.length}**\n\n`;
        if (found.length > 0) {
            msg += `**✅ Found (${found.length}):**\n`;
            msg += found.map(r => `> [${r.name}](<${r.url}>)`).join('\n') + '\n\n';
        }
        if (notFound.length > 0) {
            msg += `**❌ Not Found:** ${notFound.map(r => r.name).join(', ')}`;
        }

        // Split if over 2000 chars
        const _chunks = msg.match(/[\s\S]{1,1900}/g) || [msg];
        await message.edit(_chunks[0]).catch(() => {});
        for (let _i = 1; _i < _chunks.length; _i++) {
            await message.channel.send(_chunks[_i]).catch(() => {});
        }
    }
};
