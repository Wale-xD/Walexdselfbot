const https = require('https');

function httpsGet(url) {
    return new Promise((resolve, reject) => {
        https.get(url, { headers: { 'User-Agent': 'Mozilla/5.0' } }, (res) => {
            let body = '';
            res.on('data', chunk => body += chunk);
            res.on('end', () => {
                try { resolve({ status: res.statusCode, body: JSON.parse(body) }); }
                catch (e) { resolve({ status: res.statusCode, body: {} }); }
            });
        }).on('error', reject);
    });
}

module.exports = {
    name: 'reverseuser',
    description: 'Extract real name, bio, location from GitHub and Reddit.',
    aliases: ['revuser', 'profilesearch'],
    cooldown: 10,
    async execute(client, message, args) {
        if (!args.length) return message.edit('Usage: `!reverseuser <username>`').catch(() => {});
        const username = args[0];
        await message.edit(`🔍 Reverse searching **${username}**...`).catch(() => {});

        const [ghRes, rdRes] = await Promise.all([
            httpsGet(`https://api.github.com/users/${username}`),
            httpsGet(`https://www.reddit.com/user/${username}/about.json`)
        ]);

        let msg = `**🔍 Reverse Username: ${username}**\n\n`;

        if (ghRes.status === 200 && ghRes.body.login) {
            const gh = ghRes.body;
            msg += `**🐙 GitHub:**\n`;
            if (gh.name) msg += `> **Name:** ${gh.name}\n`;
            if (gh.bio) msg += `> **Bio:** ${gh.bio}\n`;
            if (gh.location) msg += `> **Location:** ${gh.location}\n`;
            if (gh.company) msg += `> **Company:** ${gh.company}\n`;
            if (gh.blog) msg += `> **Website:** ${gh.blog}\n`;
            if (gh.email) msg += `> **Email:** ${gh.email}\n`;
            msg += `> **Repos:** ${gh.public_repos} • **Followers:** ${gh.followers}\n`;
            msg += `> **Created:** ${new Date(gh.created_at).toDateString()}\n\n`;
        } else {
            msg += `**🐙 GitHub:** Not found\n\n`;
        }

        if (rdRes.status === 200 && rdRes.body.data) {
            const rd = rdRes.body.data;
            msg += `**🤖 Reddit:**\n`;
            msg += `> **Karma:** ${(rd.link_karma + rd.comment_karma).toLocaleString()}\n`;
            msg += `> **Created:** ${new Date(rd.created_utc * 1000).toDateString()}\n`;
            if (rd.subreddit?.title) msg += `> **Display Name:** ${rd.subreddit.title}\n`;
            if (rd.subreddit?.public_description) msg += `> **About:** ${rd.subreddit.public_description.substring(0, 100)}\n`;
        } else {
            msg += `**🤖 Reddit:** Not found\n`;
        }

        await message.edit(msg).catch(() => {});
    }
};
