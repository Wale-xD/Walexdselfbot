module.exports = {
    name: 'hack',
    description: 'Fake-hack a user with an animated message.',
    aliases: ['fakehack', 'hacked'],
    cooldown: 10,
    async execute(client, message, args) {
        await message.delete().catch(() => {});
        const userId = args[0]?.replace(/[<@!>]/g, '') || message.author.id;
        const user = await client.users.fetch(userId).catch(() => message.author);
        const randEmail = () => ['gmail.com','yahoo.com','hotmail.com','protonmail.com'][Math.floor(Math.random()*4)];
        const randPwd = () => ['password123','iloveyou','qwerty','letmein','sunshine','dragon'][Math.floor(Math.random()*6)];
        const randLoc = () => ['New York, USA','California, USA','London, UK','Tokyo, Japan','Sydney, Australia','Toronto, Canada'][Math.floor(Math.random()*6)];
        const stages = [
            `\`Hacking ${user.tag}...\``,
            `\`Hacking ${user.tag}...\nConnecting to mainframe...\``,
            `\`Hacking ${user.tag}...\nConnecting to mainframe...\nCaching data...\``,
            `\`Hacking ${user.tag}...\nConnecting to mainframe...\nCaching data...\nCracking password...\``,
            `\`Hacking ${user.tag}...\nConnecting to mainframe...\nCaching data...\nCracking password...\nFinalizing dox...\``,
            `\`\`\`Successfully hacked ${user.tag}\nEmail: ${user.username}@${randEmail()}\nPassword: ${randPwd()}\nLocation: ${randLoc()}\nIP: ${Math.floor(Math.random()*255)}.${Math.floor(Math.random()*255)}.${Math.floor(Math.random()*255)}.${Math.floor(Math.random()*255)}\`\`\``,
        ];
        const m = await message.channel.send(stages[0]);
        for (let i = 1; i < stages.length; i++) {
            await new Promise(r => setTimeout(r, 1200));
            await m.edit(stages[i]).catch(() => {});
        }
    }
};