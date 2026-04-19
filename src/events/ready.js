const { joinVoiceChannel } = require('@discordjs/voice');
const fs   = require('fs');
const path = require('path');

const configPath = path.join(__dirname, '..', 'data', 'vc_config.json');

const joinSavedVC = (client) => {
    if (fs.existsSync(configPath)) {
        try {
            const vcConfig = JSON.parse(fs.readFileSync(configPath, 'utf8'));
            if (vcConfig.guildId && vcConfig.channelId) {
                const guild = client.guilds.cache.get(vcConfig.guildId);
                if (!guild) return;
                joinVoiceChannel({
                    channelId: vcConfig.channelId,
                    guildId: guild.id,
                    adapterCreator: guild.voiceAdapterCreator,
                    selfDeaf: false,
                    selfMute: true,
                });
                console.log(`[24/7] Rejoined saved channel on startup.`);
            }
        } catch (error) {
            console.error('[24/7] Failed to rejoin VC on startup:', error);
        }
    }
};

const { init } = require('../utils/sniperState');

module.exports = async (client) => {
    // Load saved sniper states from file
    await init(client);
    // Set invisible so the account appears offline to everyone.
    // You will still appear online when you log in from your own device.
    client.user.setPresence({ status: 'invisible' });

    console.log('------------------------------------');
    console.log(`Client is ready! (invisible)`);
    console.log(`Logged in as: ${client.user.tag}`);
    console.log(`User ID: ${client.user.id}`);
    console.log(`Prefix: ${process.env.PREFIX}`);
    console.log('------------------------------------');

    joinSavedVC(client);
};
