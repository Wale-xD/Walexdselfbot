module.exports = async (client, message) => {
    if (!message || !message.author || message.author.id === client.user.id) return;
    if (!client.snipedMessages) client.snipedMessages = {};
    if (!client.snipeHistory) client.snipeHistory = {};

    const entry = {
        author: message.author?.tag || 'Unknown',
        content: message.content || '[no content]',
        attachment: message.attachments?.first()?.proxyURL || null,
    };
    client.snipedMessages[message.channel.id] = entry;

    if (!client.snipeHistory[message.channel.id]) client.snipeHistory[message.channel.id] = [];
    client.snipeHistory[message.channel.id].push(entry);
    if (client.snipeHistory[message.channel.id].length > 50) client.snipeHistory[message.channel.id].shift();
};
