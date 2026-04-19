const https = require('https');
module.exports = {
    name: 'etymology',
    description: 'Find the origin/etymology of a word.',
    aliases: ['origin', 'wordorigin'],
    async execute(client, message, args) {
        if (!args.length) return message.edit('Usage: `etymology <word>`').catch(() => {});
        const word = args[0].toLowerCase();
        await message.edit(`🔍 Looking up etymology for **${word}**...`).catch(() => {});
        try {
            const data = await new Promise((resolve, reject) => {
                https.get(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(word)}`, r => {
                    let d = ''; r.on('data', c => d += c);
                    r.on('end', () => { try { resolve(JSON.parse(d)); } catch { reject(new Error('parse')); } });
                }).on('error', reject);
            });

            if (!Array.isArray(data) || !data[0]) throw new Error('not found');

            const entry = data[0];
            const origin = entry.origin || 'No etymology data available.';
            const phonetic = entry.phonetic || '';

            // Collect definitions from all meanings
            const defs = [];
            for (const meaning of (entry.meanings || []).slice(0, 3)) {
                const def = meaning.definitions?.[0]?.definition;
                if (def) defs.push(`*(${meaning.partOfSpeech})* ${def}`);
            }

            let output = `**Etymology of "${word}"** ${phonetic}\n\n`;
            output += `> **Origin:** ${origin}\n\n`;
            if (defs.length) output += `**Definitions:**\n${defs.map(d => `• ${d}`).join('\n')}`;

            await message.edit(output).catch(() => {});
        } catch {
            await message.edit(`❌ Could not find etymology for **${word}**. Check the spelling.`).catch(() => {});
        }
    }
};
