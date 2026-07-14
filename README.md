# PCSO Roleplay Bot

A Discord bot for Pinellas County Sheriff's Office roleplay servers — built on discord.js v14.
Handles infractions, promotions, a full ticket system, individual duty shifts, and server-wide mass shifts.

## Setup

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment**
   Copy `.env.example` to `.env` and fill in your bot token, client ID, guild ID, role IDs, and channel IDs.
   ```bash
   cp .env.example .env
   ```

3. **Deploy slash commands** (run once, and again whenever commands change)
   ```bash
   npm run deploy
   ```

4. **Start the bot**
   ```bash
   npm start
   ```

## Required Bot Permissions

When generating your invite link in the Discord Developer Portal, enable:
- `applications.commands`
- `bot` scope with: Manage Roles, Manage Channels, Send Messages, Manage Messages, Embed Links, Read Message History

Also enable the **Server Members Intent** and **Message Content Intent** under Bot settings.

## Commands

### Infractions
| Command | Description |
|---|---|
| `/infraction-add` | Issue an infraction to a deputy (type, reason, auto-calculated points) |
| `/infraction-view` | View a deputy's full infraction history and total points |
| `/infraction-remove` | Remove an infraction by its ID |

### Promotions
| Command | Description |
|---|---|
| `/promote` | Promote a deputy — optionally swaps roles, logs it, and DMs the deputy |

### Tickets
| Command | Description |
|---|---|
| `/ticket-panel` | Posts the category select-menu panel (General Support, Command Complaint, Ban Appeal, LOA Request) |
| `/ticket-close` | Closes the ticket channel it's run in (also available via the in-channel button) |

Tickets auto-create a private channel per category, ping support staff, and auto-delete 10 seconds after closing.

### Shifts
| Command | Description |
|---|---|
| `/shift-start` | Clock in — assigns the on-duty role and logs the start |
| `/shift-end` | Clock out — removes the on-duty role and logs total duration |

### Mass Shifts
| Command | Description |
|---|---|
| `/mass-shift start [reason]` | Announces a mass shift, pings the on-duty role, posts Join/Leave buttons |
| `/mass-shift end` | Ends the active mass shift and freezes the roster |
| `/mass-shift status` | Shows the current mass shift roster |

## Data Storage

All records are stored as flat JSON files in `/data` (created automatically on first run):
`infractions.json`, `promotions.json`, `tickets.json`, `shifts.json`, `massShifts.json`.

This is fine for small-to-mid servers. If you outgrow it, swap the functions in `utils/database.js`
for calls to SQLite/Postgres/MongoDB — every command file only talks to that module, so the rest
of the bot doesn't need to change.

## Customization

- **Colors & branding**: `config.js` → `colors` object (currently sheriff gold / forest green).
- **Ticket categories**: `config.js` → `ticketCategories` array.
- **Infraction types & point values**: `config.js` → `infractionTypes` array.
- **Role/channel IDs**: all pulled from `.env` — never hardcoded, so redeploying to a new server is just a new `.env`.
