const fs = require('fs');
const path = require('path');

const commandsDir = path.join(__dirname, '..', '..', 'commands');
let commandCategories = {};

function cacheCommandCategories(client) {
    const categories = {};
    try {
        const categoryFolders = fs.readdirSync(commandsDir)
            .filter(file => fs.statSync(path.join(commandsDir, file)).isDirectory());
        for (const folder of categoryFolders) {
            categories[folder] = [];
            const commandFiles = fs.readdirSync(path.join(commandsDir, folder))
                .filter(file => file.endsWith('.js'));
            for (const file of commandFiles) {
                try {
                    const command = require(path.join(commandsDir, folder, file));
                    if (command.name) categories[folder].push(command);
                } catch (_) {}
            }
        }
        commandCategories = categories;
    } catch (error) {
        console.error("Failed to build command categories:", error);
        commandCategories = categories;
    }
}

function splitMessage(text, maxLen = 1900) {
    const chunks = [];
    const lines = text.split('\n');
    let current = '';
    for (const line of lines) {
        if ((current + '\n' + line).length > maxLen) {
            if (current) chunks.push(current.trim());
            current = line;
        } else {
            current += (current ? '\n' : '') + line;
        }
    }
    if (current) chunks.push(current.trim());
    return chunks;
}

module.exports = {
    name: 'help',
    description: 'Displays a list of available commands, or info about a specific command.',
    aliases: ['h', 'commands'],
    cooldown: 3,
    async execute(client, message, args) {
        cacheCommandCategories(client);
        const prefix = process.env.PREFIX;
        const { commands } = client;

        if (args.length) {
            const name = args[0].toLowerCase();
            const command = commands.get(name) || commands.find(c => c.aliases && c.aliases.includes(name));
            const categoryCommands = commandCategories[name];

            if (command) {
                let txt = `**Command:** \`${prefix}${command.name}\`\n`;
                if (command.aliases && command.aliases.length) txt += `**Aliases:** ${command.aliases.map(a => `\`${prefix}${a}\``).join(', ')}\n`;
                if (command.description) txt += `**Description:** ${command.description}\n`;
                if (command.cooldown) txt += `**Cooldown:** ${command.cooldown}s\n`;
                return message.edit(txt).catch(console.error);
            }

            if (categoryCommands && categoryCommands.length) {
                let txt = `**${name.charAt(0).toUpperCase() + name.slice(1)} Commands**\n\n`;
                categoryCommands.forEach(cmd => {
                    txt += `\`${prefix}${cmd.name}\` — ${cmd.description || 'No description'}\n`;
                });
                const chunks = splitMessage(txt);
                await message.edit(chunks[0]).catch(console.error);
                for (let i = 1; i < chunks.length; i++) {
                    await message.channel.send(chunks[i]).catch(console.error);
                }
                return;
            }

            return message.edit(`\`${name}\` is not a valid command or category.`).catch(console.error);
        }

        // Full list — split into multiple messages
        let fullText = `**WalexD Selfbot — Command List**\n`;
        fullText += `Use \`${prefix}help [category]\` for detailed list  |  \`${prefix}help [command]\` for command info\n\n`;

        const catEmojis = {
            account: '👤', ai: '🤖', antinuke: '🛡️', basic: '📌',
            clone: '🖨️', emotes: '🫂', fun: '😂', games: '🎮',
            image: '🖼️', info: '📰', management: '⚙️', misc: '🔧',
            moderator: '🔨', nsfw: '🔞', nuke: '💣', osint: '🔍',
            sniper: '🎯', status: '🎭', tempmail: '📧', text: '✏️',
            troll: '😈', utility: '🛠️', vc: '🎙️',
        };

        for (const category in commandCategories) {
            const cmds = commandCategories[category];
            if (!cmds.length) continue;
            const emoji = catEmojis[category] || '📁';
            const label = category.charAt(0).toUpperCase() + category.slice(1);
            const list = cmds.map(c => `\`${c.name}\``).join(', ');
            fullText += `${emoji} **${label}** (${cmds.length})\n${list}\n\n`;
        }

        const chunks = splitMessage(fullText);
        await message.edit(chunks[0]).catch(console.error);
        for (let i = 1; i < chunks.length; i++) {
            await message.channel.send(chunks[i]).catch(console.error);
        }
    }
};
