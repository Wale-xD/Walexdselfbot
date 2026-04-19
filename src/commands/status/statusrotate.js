let rotatorInterval = null;
let statusList = [];
let currentIndex = 0;

module.exports = {
    name: 'statusrotate',
    description: 'Rotate through a list of statuses automatically.',
    aliases: ['rotatestatus', 'sr'],
    cooldown: 3,
    async execute(client, message, args) {
        const sub = args[0]?.toLowerCase();

        if (sub === 'stop') {
            if (!rotatorInterval) return message.edit('No rotator is active.').catch(() => {});
            clearInterval(rotatorInterval);
            rotatorInterval = null;
            statusList = [];
            client.user.setPresence({ activities: [], status: 'online' });
            return message.edit('✅ Status rotator stopped.').catch(() => {});
        }

        if (sub === 'start') {
            if (!statusList.length) return message.edit('No statuses added. Use `!statusrotate add <status>` first.').catch(() => {});
            if (rotatorInterval) return message.edit('Rotator already running. Use `!statusrotate stop` first.').catch(() => {});

            const interval = parseInt(args[1]) || 10;
            rotatorInterval = setInterval(() => {
                const status = statusList[currentIndex % statusList.length];
                client.user.setPresence({ activities: [{ name: status, type: 'PLAYING' }], status: 'online' });
                currentIndex++;
            }, interval * 1000);

            return message.edit(`✅ Rotating ${statusList.length} statuses every ${interval} seconds.`).catch(() => {});
        }

        if (sub === 'add') {
            const status = args.slice(1).join(' ');
            if (!status) return message.edit('Usage: `!statusrotate add <status>`').catch(() => {});
            statusList.push(status);
            return message.edit(`✅ Added: **${status}** (${statusList.length} total)`).catch(() => {});
        }

        if (sub === 'list') {
            if (!statusList.length) return message.edit('No statuses added yet.').catch(() => {});
            return message.edit(`**Status List:**\n${statusList.map((s, i) => `${i + 1}. ${s}`).join('\n')}`).catch(() => {});
        }

        if (sub === 'clear') {
            statusList = [];
            return message.edit('✅ Status list cleared.').catch(() => {});
        }

        let msg = `**🔄 Status Rotator Commands:**\n\n`;
        msg += `> \`!statusrotate add <status>\` — Add a status\n`;
        msg += `> \`!statusrotate list\` — See all statuses\n`;
        msg += `> \`!statusrotate start [seconds]\` — Start rotating (default 10s)\n`;
        msg += `> \`!statusrotate stop\` — Stop rotating\n`;
        msg += `> \`!statusrotate clear\` — Clear all statuses`;
        await message.edit(msg).catch(() => {});
    }
};
