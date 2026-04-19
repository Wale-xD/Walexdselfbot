const axios = require('axios');

module.exports = {
    name: 'dictionary',
    description: 'Looks up a word in the dictionary.',
    aliases: ['dict', 'define'],
    cooldown: 10,
    async execute(client, message, args) {
        if (!args.length) {
            return message.edit('Please provide a word to look up.').catch(() => {});
        }

        const word = args[0].toLowerCase();

        try {
            const response = await axios.get(`https://api.dictionaryapi.dev/api/v2/entries/en/${word}`);
            const entry = response.data[0];
            
            let dictReport = `**Dictionary: ${word}**\n\n`;

            if (entry.phonetic) {
                dictReport += `> **Pronunciation:** ${entry.phonetic}\n\n`;
            }

            entry.meanings.slice(0, 3).forEach((meaning, index) => {
                dictReport += `**${index + 1}. As a ${meaning.partOfSpeech}**\n`;
                const definition = meaning.definitions[0];
                dictReport += `> ${definition.definition}\n`;
                if (definition.example) {
                    dictReport += `> *Example: "${definition.example}"*\n`;
                }
                dictReport += `\n`;
            });

            const _text = dictReport.trim();
            const _chunks = _text.match(/[\s\S]{1,1900}/g) || [_text];
            await message.edit(_chunks[0]).catch(() => {});
            for (let _i = 1; _i < _chunks.length; _i++) {
                await message.channel.send(_chunks[_i]).catch(() => {});
            }

        } catch (error) {
            await message.edit(`Could not find dictionary information for **${word}**.`).catch(() => {});
        }
    }
};