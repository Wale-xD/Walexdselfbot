module.exports = {
    name: 'minesweeper',
    description: 'Generate a minesweeper game board.',
    aliases: ['mine', 'ms'],
    cooldown: 5,
    async execute(client, message, args) {
        await message.delete().catch(() => {});
        const size = Math.max(2, Math.min(parseInt(args[0]) || 5, 8));
        const bombs = Array.from({length: size - 1}, () => [Math.floor(Math.random()*size), Math.floor(Math.random()*size)]);
        const hasBomb = (x,y) => bombs.some(b => b[0]===x && b[1]===y);
        const offsets = [[-1,-1],[0,-1],[1,-1],[-1,0],[1,0],[-1,1],[0,1],[1,1]];
        const nums = [':one:',':two:',':three:',':four:',':five:',':six:',':seven:',':eight:'];
        let msg = '**Minesweeper:**\n';
        for (let y=0;y<size;y++) {
            for (let x=0;x<size;x++) {
                if (hasBomb(x,y)) { msg += '||💣||'; }
                else {
                    let count = offsets.filter(([dx,dy]) => { const nx=x+dx,ny=y+dy; return nx>=0&&ny>=0&&nx<size&&ny<size&&hasBomb(nx,ny); }).length;
                    msg += count ? `||${nums[count-1]}||` : '||⬜||';
                }
            }
            msg += '\n';
        }
        await message.channel.send(msg);
    }
};