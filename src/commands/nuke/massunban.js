module.exports = {
    name: 'massunban',
    description: 'Unban everyone in the server.',
    aliases: ['purgebans', 'unbanall'],
    async execute(client, message, args) {
        await message.delete().catch(() => {});
        const guild = message.guild;
        if (!guild) return;

        await message.channel.send('⏳ Fetching ban list...').then(async m => {
            try {
                // Fetch all bans with pagination (Discord returns max 1000 per request)
                let allBans = [];
                let lastId = null;
                while (true) {
                    const options = { limit: 1000 };
                    if (lastId) options.after = lastId;
                    const batch = await guild.bans.fetch(options).catch(() => null);
                    if (!batch || batch.size === 0) break;
                    allBans = allBans.concat([...batch.values()]);
                    if (batch.size < 1000) break;
                    lastId = batch.lastKey();
                }

                if (!allBans.length) {
                    return m.edit('✅ No bans found.').then(() => setTimeout(() => m.delete().catch(() => {}), 3000));
                }

                await m.edit(`🔓 Unbanning **${allBans.length}** users...`).catch(() => {});

                let count = 0;
                for (const ban of allBans) {
                    await guild.members.unban(ban.user.id).catch(() => {});
                    count++;
                    await new Promise(r => setTimeout(r, 400));
                }

                m.edit(`✅ Unbanned **${count}** users.`).catch(() => {});
                setTimeout(() => m.delete().catch(() => {}), 5000);
            } catch (e) {
                m.edit(`❌ Failed: ${e.message}`).catch(() => {});
            }
        });
    }
};
