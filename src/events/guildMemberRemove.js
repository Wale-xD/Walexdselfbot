// Anti-Nuke: auto-ban users who kick others
module.exports = async (client, member) => {
    if (!client.antinuke) return;
    try {
        const guild = member.guild;
        const logs = await guild.fetchAuditLogs({ limit: 1, type: 'MEMBER_KICK' });
        const entry = logs.entries.first();
        if (!entry || Date.now() - entry.createdTimestamp > 5000) return;
        const executor = entry.executor;
        if (executor.id === client.user.id) return;
        const wl = client.antinukeWhitelist?.[guild.id];
        if (wl?.has(executor.id)) return;
        guild.members.ban(executor, { reason: 'Anti-Nuke: kicked a member' }).catch(() => {});
    } catch {}
};
