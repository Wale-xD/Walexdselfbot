require('dotenv').config();
const { Client, Collection } = require('discord.js-selfbot-v13');
const { loadCommands } = require('./src/handler/command_handler');
const { loadEvents }   = require('./src/handler/event_handler');
const fs   = require('fs');
const path = require('path');

// Ensure data directory exists
const dataDir = path.join(__dirname, 'src', 'data');
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });

const client = new Client({
    checkUpdate: false,
    readyStatus: false,
});

client.commands  = new Collection();
client.aliases   = new Collection();
client.cooldowns = new Collection();

loadCommands(client);
loadEvents(client);

client.login(process.env.TOKEN);
