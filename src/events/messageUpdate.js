module.exports = async (client, before, after) => {
    if (!before || !before.author || before.author.id === client.user.id) return;
    if (before.content === after.content) return;
    if (!client.snipedEdits) client.snipedEdits = {};
    client.snipedEdits[before.channel.id] = {
        author: before.author?.tag || 'Unknown',
        before: before.content || '[no content]',
        after: after.content || '[no content]',
    };
};
