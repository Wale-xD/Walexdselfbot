let massDmRunning = false;
let massDmStop = false;

module.exports = {
    name: 'massdm',
    description: 'Send a DM to all members in the current server.',
    aliases: ['dmall', 'dmmass'],
    cooldown: 10,
    async execute(client, message, args) {
        if (args[0]?.toLowerCase() === 'stop') {
            if (!massDmRunning) return message.edit('No mass DM is running.').catch(() => {});
            massDmStop = true;
            return message.edit('⏹️ Stopping mass DM...').catch(() => {});
        }

        if (!message.guild) return message.edit('This command only works in a server.').catch(() => {});
        const text = args.join(' ');
        if (!text) return message.edit('Usage: `!massdm <message>` | `!massdm stop`').catch(() => {});

        if (massDmRunning) return message.edit('Mass DM already running. Use `!massdm stop` to stop.').catch(() => {});

        massDmRunning = true;
        massDmStop = false;

        await message.edit(`📨 Starting mass DM to all members...`).catch(() => {});

        try {
            const members = await message.guild.members.fetch();
            let sent = 0, failed = 0;

            for (const [, member] of members) {
                if (massDmStop) break;
                if (member.user.bot || member.user.id === client.user.id) continue;
                try {
                    await member.user.send(text);
                    sent++;
                    await new Promise(r => setTimeout(r, 1500));
                } catch (e) {
                    failed++;
                }
            }

            massDmRunning = false;
            massDmStop = false;
            await message.channel.send(`✅ Mass DM done. Sent: **${sent}** | Failed: **${failed}**`).catch(() => {});
        } catch (e) {
            massDmRunning = false;
            await message.edit(`❌ Error: ${e.message}`).catch(() => {});
        }
    }
};
