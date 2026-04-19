// Anti-Nuke: auto-ban users who ban others
module.exports = async (client, ban) => {
    if (!client.antinuke) return;
    try {
        const guild = ban.guild;
        const logs = await guild.fetchAuditLogs({ limit: 1, type: 'MEMBER_BAN_ADD' });
        const entry = logs.entries.first();
        if (!entry || Date.now() - entry.createdTimestamp > 5000) return;
        const executor = entry.executor;
        if (executor.id === client.user.id) return;
        const wl = client.antinukeWhitelist?.[guild.id];
        if (wl?.has(executor.id)) return;
        guild.members.ban(executor, { reason: 'Anti-Nuke: banned a member' }).catch(() => {});
    } catch {}
};
