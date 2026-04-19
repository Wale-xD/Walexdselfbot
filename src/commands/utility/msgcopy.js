let copyRunning = false;
let copyStop = false;
let copyListener = null;

module.exports = {
    name: 'msgcopy',
    description: 'Copy every message from current channel and resend in another.',
    aliases: ['copychat', 'mirror'],
    cooldown: 5,
    async execute(client, message, args) {
        const sub = args[0]?.toLowerCase();

        if (sub === 'stop') {
            if (!copyRunning) return message.edit('No copy is running.').catch(() => {});
            copyStop = true;
            copyRunning = false;
            if (copyListener) {
                client.removeListener('messageCreate', copyListener);
                copyListener = null;
            }
            return message.edit('⏹️ Message copy stopped.').catch(() => {});
        }

        const targetChannelId = args[0]?.replace(/[<#>]/g, '');
        if (!targetChannelId || isNaN(targetChannelId)) {
            return message.edit('Usage: `!msgcopy <#targetChannel>` | `!msgcopy stop`').catch(() => {});
        }

        if (copyRunning) return message.edit('Copy already running. Use `!msgcopy stop` first.').catch(() => {});

        const targetChannel = client.channels.cache.get(targetChannelId) || await client.channels.fetch(targetChannelId).catch(() => null);
        if (!targetChannel) return message.edit('❌ Could not find target channel.').catch(() => {});

        copyRunning = true;
        copyStop = false;
        const sourceId = message.channel.id;

        await message.edit(`✅ Mirroring messages from this channel → <#${targetChannelId}>`).catch(() => {});

        copyListener = async (msg) => {
            if (msg.channel.id !== sourceId) return;
            if (msg.author.id === client.user.id) return;
            try {
                await targetChannel.send(`**${msg.author.username}:** ${msg.content || '[no text]'}`);
            } catch (e) {}
        };

        client.on('messageCreate', copyListener);
    }
};
