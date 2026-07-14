require('dotenv').config();

module.exports = {
  token: process.env.DISCORD_TOKEN,
  clientId: process.env.CLIENT_ID,
  guildId: process.env.GUILD_ID,

  roles: {
    onDuty: process.env.ON_DUTY_ROLE_ID || null,
    deputy: process.env.DEPUTY_ROLE_ID || null,
    highCommand: process.env.HIGH_COMMAND_ROLE_ID || null,
    supportStaff: process.env.SUPPORT_STAFF_ROLE_ID || null,
  },

  channels: {
    infractionLog: process.env.INFRACTION_LOG_CHANNEL_ID || null,
    promotionLog: process.env.PROMOTION_LOG_CHANNEL_ID || null,
    ticketCategory: process.env.TICKET_CATEGORY_ID || null,
    ticketLog: process.env.TICKET_LOG_CHANNEL_ID || null,
    shiftLog: process.env.SHIFT_LOG_CHANNEL_ID || null,
    massShiftAnnounce: process.env.MASS_SHIFT_ANNOUNCE_CHANNEL_ID || null,
  },

  // PCSO visual identity - sheriff gold & forest green
  colors: {
    asphalt: 0x1c1e22,
    deputyTan: 0xc9a876,
    sheriffGreen: 0x1c3d2e,
    sheriffGold: 0xd4af37,
    alertRed: 0xd7263d,
    success: 0x2ecc71,
  },

  ticketCategories: [
    { id: 'general_support', label: 'General Support', emoji: '🛠️', description: 'General questions or issues' },
    { id: 'command_complaint', label: 'Command Complaint', emoji: '⚠️', description: 'Report an issue with a command member' },
    { id: 'ban_appeal', label: 'Ban Appeal', emoji: '🔓', description: 'Appeal a server or in-game ban' },
    { id: 'loa_request', label: 'LOA Request', emoji: '📋', description: 'Request a leave of absence' },
  ],

  infractionTypes: [
    { name: 'Verbal Warning', points: 1 },
    { name: 'Written Warning', points: 2 },
    { name: 'Strike', points: 3 },
    { name: 'Suspension', points: 5 },
    { name: 'Demotion', points: 7 },
    { name: 'Termination', points: 10 },
  ],
};
