const translate = require('translate-google');

module.exports = {
    name: 'translate',
    description: 'Translate text to another language. Usage: translate <lang> <text>',
    aliases: ['tr'],
    async execute(client, message, args) {
        const prefix = process.env.PREFIX;
        const target = args[0];
        const text   = args.slice(1).join(' ');
        if (!target || !text) {
            return message.edit(`Usage: \`${prefix}translate <language_code> <text>\`\nExample: \`${prefix}translate es Hello World\``).catch(() => {});
        }
        try {
            const result = await translate(text, { to: target });
            await message.edit(`\`\`\`\nTranslated → [${target}]\n\nOriginal:\n${text}\n\nTranslation:\n${result}\n\`\`\``).catch(() => {});
        } catch (err) {
            console.error('Translate error:', err);
            await message.edit('❌ Translation failed. Check the language code and try again.').catch(() => {});
        }
    }
};
