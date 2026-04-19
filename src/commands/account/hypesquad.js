const https = require('https');

module.exports = {
    name: 'hypesquad',
    description: 'Change your HypeSquad house. Options: bravery, brilliance, balance, random.',
    aliases: ['changehypesquad', 'house'],
    cooldown: 5,
    async execute(client, message, args) {
        await message.delete().catch(() => {});
        const house = args[0]?.toLowerCase();
        const houses = { bravery: 1, brilliance: 2, balance: 3 };
        let houseId = houses[house];
        if (!houseId) {
            if (house === 'random') {
                houseId = [1, 2, 3][Math.floor(Math.random() * 3)];
            } else {
                return message.channel.send('Usage: `hypesquad <bravery|brilliance|balance|random>`').then(m => setTimeout(() => m.delete().catch(() => {}), 4000));
            }
        }
        const token = process.env.TOKEN;
        const payload = JSON.stringify({ house_id: houseId });
        const req = https.request({
            hostname: 'discord.com',
            path: '/api/v9/hypesquad/online',
            method: 'POST',
            headers: { Authorization: token, 'Content-Type': 'application/json', 'Content-Length': payload.length }
        }, res => {
            const houseName = Object.keys(houses).find(k => houses[k] === houseId);
            message.channel.send(`🏅 HypeSquad set to **${houseName}**!`).then(m => setTimeout(() => m.delete().catch(() => {}), 4000));
        });
        req.write(payload);
        req.end();
    }
};
