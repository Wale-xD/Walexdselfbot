const https = require('https');
module.exports = {
    name: 'readall',
    description: 'Mark all servers as read.',
    aliases: ['read', 'markread', 'ack'],
    async execute(client, message, args) {
        await message.delete().catch(() => {});
        const token = process.env.TOKEN;
        if (!token) return;
        let count = 0;
        for (const guild of client.guilds.cache.values()) {
            await new Promise(resolve => {
                const req = https.request({
                    hostname: 'discord.com',
                    path: `/api/v9/guilds/${guild.id}/ack`,
                    method: 'POST',
                    headers: { Authorization: token, 'Content-Type': 'application/json', 'Content-Length': 2 }
                }, res => { res.resume(); resolve(); });
                req.on('error', () => resolve());
                req.write('{}'); req.end();
            });
            count++;
            await new Promise(r => setTimeout(r, 200));
        }
        await message.channel.send(`✅ Marked **${count}** servers as read.`).then(m => setTimeout(() => m.delete().catch(() => {}), 3000));
    }
};
