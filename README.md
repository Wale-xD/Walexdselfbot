# 🌙 WalexD Selfbot — Full Guide

> ⚠️ **Disclaimer:** Selfbots violate Discord's Terms of Service. Use at your own risk. This is for educational purposes only.

---

## 📦 Installation

### Requirements
- [Node.js v18+](https://nodejs.org)
- A Discord account token

### Steps

```bash
# 1. Clone or download the project
git clone https://github.com/selfsyncwalexD/walexD-selfbot.git
cd walexD-selfbot

# 2. Install dependencies
npm install

# 3. Copy the example env file
cp example.env .env

# 4. Edit .env with your values (see below)

# 5. Run the bot
npm start
```

---

## 🔑 .env Setup

Open `.env` and fill in the following:

```env
TOKEN=your_discord_user_token_here
PREFIX=!
GEMINI_API_KEY=your_gemini_key_here
NASA_API_KEY=your_nasa_key_here
```

### How to get each key:

| Key | How to Get | Free? | Credit Card? |
|-----|-----------|-------|--------------|
| `TOKEN` | Open Discord in browser → F12 → Network → any request → copy `Authorization` header | ✅ Free | ❌ No |
| `GEMINI_API_KEY` | Go to [aistudio.google.com](https://aistudio.google.com) → Get API Key | ✅ Free | ❌ No |
| `NASA_API_KEY` | Go to [api.nasa.gov](https://api.nasa.gov) → Generate API Key | ✅ Free | ❌ No |

> All other commands use APIs that require **no key at all**.

---

## 📋 All Commands

Replace `!` with whatever you set as your `PREFIX`.

---

### 🤖 AI
| Command | Description |
|---------|-------------|
| `!ai on` | Enable AI auto-reply in DMs |
| `!ai off` | Disable AI auto-reply |
| `!ai prompt <text>` | Set a custom AI personality/prompt |

> Requires `GEMINI_API_KEY`. When enabled, the bot auto-replies when someone mentions your username or replies to you in DMs.

---

### 👤 Basic
| Command | Aliases | Description |
|---------|---------|-------------|
| `!avatar [@user]` | `!av` | Get anyone's full avatar URL |
| `!botstats` | — | Show selfbot stats |
| `!help` | — | List all commands |
| `!math <expression>` | — | Advanced calculator |
| `!nickname <name>` | — | Change your nickname |
| `!ping` | `!pong` | Check latency |
| `!qrcode <text>` | — | Generate a QR code |
| `!servericon` | — | Get server icon URL |
| `!serverinfo` | — | Show server details |
| `!translate <lang> <text>` | — | Translate text (e.g. `!translate es hello`) |
| `!userinfo [@user]` | — | Show user profile info |
| `!tracker start <@user>` | `!track` | Track a user's messages to a log file |
| `!tracker stop <@user>` | — | Stop tracking a user |
| `!tracker list` | — | List tracked users |

---

### 🔍 OSINT
| Command | Aliases | Description |
|---------|---------|-------------|
| `!username <username>` | `!usersearch` | Search a username across 30+ platforms |
| `!email <email>` | `!emailinfo` | Investigate an email address |
| `!whois <domain>` | `!domaininfo` | DNS + domain lookup |
| `!reverseuser <username>` | `!revuser` | Extract real name/bio/location from GitHub & Reddit |
| `!breach <email>` | `!leaked` | Check if email was in a data breach (10 free/day) |
| `!iplookup <ip>` | `!ip` | IP geolocation and ISP info |

> All OSINT commands are 100% free, no API keys needed.

---

### 📧 Temp Mail
| Command | Aliases | Description |
|---------|---------|-------------|
| `!tempmail create` | `!tm create` | Create a new disposable email address |
| `!tempmail list` | `!tm list` | List all your saved emails |
| `!tempmail inbox <email>` | `!tm inbox` | Check inbox for new emails |
| `!tempmail delete <email>` | `!tm delete` | Delete an email from your list |

> Uses [mail.tm](https://mail.tm) — completely free, no key needed. Emails and their inboxes are saved locally in `src/data/tempmail.json`.

---

### 😂 Fun
| Command | Aliases | Description |
|---------|---------|-------------|
| `!8ball <question>` | — | Magic 8-ball answer |
| `!coinflip` | — | Heads or tails |
| `!dadjoke` | `!joke` | Random dad joke |
| `!dice` | — | Roll a dice |
| `!gayrate [@user]` | — | Gay rate percentage |
| `!loverate [@user]` | — | Love rate between users |
| `!mock <text>` | — | Convert text to SpOnGeBoB cAsE |
| `!numberfact <number>` | — | Random fact about a number |
| `!textstats <text>` | — | Count words, chars, sentences |

---

### 🎮 Games
| Command | Description |
|---------|-------------|
| `!blackjack` | Play blackjack |
| `!guess` | Number guessing game |
| `!hangman` | Hangman game |
| `!roulette` | Roulette |
| `!rps <rock/paper/scissors>` | Rock paper scissors |
| `!slotmachine` | Slot machine |

---

### 📰 Info
| Command | Aliases | Description |
|---------|---------|-------------|
| `!apod` | `!nasa` `!space` | NASA Astronomy Picture of the Day |
| `!crypto <coin>` | `!price` | Live crypto price (e.g. `!crypto bitcoin`) |
| `!dictionary <word>` | — | Word definition |
| `!etymology <word>` | — | Word origin history |
| `!exchange <amount> <from> <to>` | `!currency` | Currency converter |
| `!funfact` | — | Random fun fact |
| `!gitsearch <query>` | — | Search GitHub repos |
| `!gituser <username>` | — | GitHub user profile |
| `!imdb <movie>` | — | Movie IMDB link |
| `!quote` | — | Random inspirational quote |
| `!timezone <city>` | — | Timezone info |
| `!urban <word>` | — | Urban Dictionary definition |
| `!weather <city>` | — | Live weather info |
| `!worldtime` | — | Current time around the world |

---

### ⚙️ Management
| Command | Aliases | Description |
|---------|---------|-------------|
| `!analyze` | `!analisis` | Analyze DM stats or server stats |
| `!autoreact` | — | Auto react to messages |
| `!backup-channel` | — | Backup a channel's messages |
| `!restore-channel` | — | Restore a backed-up channel |
| `!poll <question>` | — | Create a poll |
| `!roles` | — | List server roles |
| `!security` | `!audit` | Security audit of the server |

---

### 🔨 Moderator
| Command | Description |
|---------|-------------|
| `!ban <@user>` | Ban a user (requires permission) |
| `!kick <@user>` | Kick a user (requires permission) |
| `!purge <amount>` | Delete messages |
| `!backup` | Full server backup |

---

### 🎭 Status
| Command | Aliases | Description |
|---------|---------|-------------|
| `!set-status <text>` | — | Set a custom status |
| `!247` | — | Join and stay in a voice channel 24/7 |
| `!robloxrpc` | — | Set Roblox rich presence |
| `!statusrotate add <status>` | `!sr` | Add a status to rotation list |
| `!statusrotate start [seconds]` | — | Start rotating statuses (default 10s) |
| `!statusrotate stop` | — | Stop rotating |
| `!statusrotate list` | — | View all statuses in list |
| `!statusrotate clear` | — | Clear all statuses |

---

### 😈 Troll
| Command | Aliases | Description |
|---------|---------|-------------|
| `!massmention <count> <@user>` | `!mm` | Mention a user multiple times |
| `!faketyping` | `!typing` | Start fake typing indicator forever |
| `!faketyping stop` | — | Stop fake typing |
| `!reactbomb <messageID>` | `!rb` | Bomb a message with 20 emoji reactions |
| `!invisible [count]` | `!ghost` | Send invisible/empty looking messages |
| `!massdm <message>` | `!dmall` | Send a DM to all server members |
| `!massdm stop` | — | Stop mass DM |
| `!scrape` | `!members` | Scrape all member IDs/usernames to a file |
| `!spam <count> <message>` | — | Spam a message X times (max 10) |

---

### 🛠️ Utility
| Command | Aliases | Description |
|---------|---------|-------------|
| `!ascii <text>` | — | Convert text to ASCII art |
| `!autorespond on/off` | `!ar` | Enable/disable auto-responder in DMs |
| `!autorespond add <keyword> -> <reply>` | — | Add an auto-reply rule |
| `!autorespond remove <keyword>` | — | Remove a rule |
| `!autorespond list` | — | List all rules |
| `!base64 encode/decode <text>` | — | Base64 encoder/decoder |
| `!binary <text>` | — | Text to binary |
| `!charcount <text>` | — | Character/word count |
| `!color <hex>` | — | Color info and preview |
| `!compress <text>` | — | Compress text |
| `!convert <value> <from> <to>` | — | Unit converter |
| `!countdown <seconds>` | — | Countdown timer |
| `!encode <text>` | — | URL encode text |
| `!encrypt <text>` | — | Encrypt text |
| `!hwinfo` | — | Show your hardware info |
| `!markdown <text>` | — | Markdown preview |
| `!metadata <url>` | — | File metadata extractor |
| `!msgcopy <#channel>` | `!mirror` | Mirror messages from current channel to another |
| `!msgcopy stop` | — | Stop mirroring |
| `!msgdump [limit]` | `!dump` | Save channel history to file (default 500) |
| `!palette <hex>` | — | Generate color palette |
| `!password [length]` | `!pass` | Generate a secure random password |
| `!qrdecode <imageURL>` | — | Decode a QR code from image URL |
| `!reverse <text>` | — | Reverse text |
| `!savelog` | — | Save current chat log |
| `!textstyle <text>` | — | Convert text to fancy styles |

---

## 📁 File Structure

```
moonveil-selfbot/
├── index.js                  ← Entry point
├── .env                      ← Your config (never share this)
├── example.env               ← Template
├── package.json
└── src/
    ├── commands/
    │   ├── ai/               ← AI auto-reply
    │   ├── basic/            ← Avatar, ping, userinfo, etc.
    │   ├── clone/            ← Server/emoji cloning
    │   ├── fun/              ← 8ball, dadjoke, etc.
    │   ├── games/            ← Blackjack, hangman, etc.
    │   ├── info/             ← Weather, crypto, IMDB, etc.
    │   ├── management/       ← Analyze, poll, backup, etc.
    │   ├── moderator/        ← Ban, kick, purge
    │   ├── osint/            ← Username, email, breach, whois
    │   ├── status/           ← Status, 24/7 VC, rotate
    │   ├── tempmail/         ← Disposable email system
    │   ├── troll/            ← MassDM, scrape, massmention
    │   └── utility/          ← Autorespond, msgdump, etc.
    ├── data/                 ← Auto-created, stores saved data
    ├── events/
    │   ├── messageCreate.js
    │   └── ready.js
    └── handler/
        ├── aiHandler.js
        ├── command_handler.js
        └── event_handler.js
```

---

## ❓ FAQ

**Q: Bot not responding to commands?**
Make sure `PREFIX` in `.env` is set and you're typing the right prefix.

**Q: AI not replying?**
Make sure `GEMINI_API_KEY` is set and you ran `!ai on`.

**Q: `!breach` not working?**
LeakCheck.io free tier allows 10 checks/day. Wait until tomorrow.

**Q: `!tempmail inbox` shows nothing?**
The email was just created, wait for a mail to arrive and check again.

**Q: `!massdm` not sending?**
Members with DMs disabled will fail silently — this is normal.

**Q: Commands show an error about missing files?**
The `src/data/` folder is created automatically on first run.
