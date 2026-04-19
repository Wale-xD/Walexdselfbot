// Fires as: eventFunction(client, oldState, newState)
module.exports = async (client, oldState, newState) => {
    const userId = newState.member?.user?.id;
    if (!userId || userId === client.user?.id) return;

    const member = newState.member;
    if (!member) return;

    // Check which VC the selfbot is currently in (in this guild)
    const myMember = newState.guild?.members.cache.get(client.user.id);
    const myVcId   = myMember?.voice?.channelId;

    const userInMyChannel = myVcId && newState.channelId === myVcId;

    // ── Case 1: User JOINED our channel ───────────────────────────────────────
    if (newState.channelId && newState.channelId !== oldState.channelId && userInMyChannel) {
        if (client._vcBanned?.has(userId)) {
            await member.voice.disconnect('vcban').catch(() => {});
            return;
        }
        if (client._vcMuted?.has(userId)) {
            await member.voice.setMute(true, 'vcmute').catch(() => {});
        }
        if (client._vcDeafened?.has(userId)) {
            await member.voice.setDeaf(true, 'vcdeafen').catch(() => {});
        }
        return;
    }

    // ── Case 2: User is in our channel and their mute/deaf was REMOVED ────────
    // oldState.serverMute true → newState.serverMute false = someone unmuted them
    // oldState.serverDeaf true → newState.serverDeaf false = someone undeafened them
    if (!userInMyChannel) return;

    if (client._vcMuted?.has(userId) && oldState.serverMute && !newState.serverMute) {
        await member.voice.setMute(true, 'vcmute: re-applied').catch(() => {});
    }

    if (client._vcDeafened?.has(userId) && oldState.serverDeaf && !newState.serverDeaf) {
        await member.voice.setDeaf(true, 'vcdeafen: re-applied').catch(() => {});
    }
};
