const { EmbedBuilder } = require('discord.js');
const config = require('../config');

function baseEmbed(color = config.colors.sheriffGreen) {
  return new EmbedBuilder()
    .setColor(color)
    .setTimestamp()
    .setFooter({ text: "Pinellas County Sheriff's Office" });
}

function infractionEmbed({ officer, issuer, type, points, reason, id }) {
  return baseEmbed(config.colors.alertRed)
    .setTitle('🚨 Infraction Issued')
    .addFields(
      { name: 'Deputy', value: `<@${officer.id}>`, inline: true },
      { name: 'Issued By', value: `<@${issuer.id}>`, inline: true },
      { name: 'Type', value: type, inline: true },
      { name: 'Points', value: `${points}`, inline: true },
      { name: 'Reason', value: reason || 'No reason provided' },
      { name: 'Infraction ID', value: `\`${id}\`` },
    );
}

function promotionEmbed({ officer, issuer, rank, reason }) {
  return baseEmbed(config.colors.sheriffGold)
    .setTitle('🎖️ Promotion Notice')
    .addFields(
      { name: 'Deputy', value: `<@${officer.id}>`, inline: true },
      { name: 'Promoted By', value: `<@${issuer.id}>`, inline: true },
      { name: 'New Rank', value: rank, inline: true },
      { name: 'Reason', value: reason || 'Exemplary service' },
    );
}

function ticketPanelEmbed() {
  return baseEmbed(config.colors.sheriffGreen)
    .setTitle('📟 PCSO Support Desk')
    .setDescription(
      'Select a category below to open a private ticket with our staff team.\n\n' +
      '• **General Support** – questions or general issues\n' +
      '• **Command Complaint** – report a command staff member\n' +
      '• **Ban Appeal** – appeal a ban decision\n' +
      '• **LOA Request** – request a leave of absence',
    );
}

function shiftEmbed({ user, action, duration }) {
  const color = action === 'started' ? config.colors.success : config.colors.deputyTan;
  const embed = baseEmbed(color)
    .setTitle(action === 'started' ? '🟢 Shift Started' : '🔴 Shift Ended')
    .addFields({ name: 'Deputy', value: `<@${user.id}>`, inline: true });
  if (duration) {
    embed.addFields({ name: 'Duration', value: formatDuration(duration), inline: true });
  }
  return embed;
}

function massShiftEmbed({ host, reason, participants = [], status = 'active' }) {
  const color = status === 'active' ? config.colors.sheriffGold : config.colors.deputyTan;
  return baseEmbed(color)
    .setTitle(status === 'active' ? '📢 Mass Shift In Progress' : '📋 Mass Shift Ended')
    .setDescription(reason || 'All available deputies, please join the mass shift.')
    .addFields(
      { name: 'Hosted By', value: `<@${host.id}>`, inline: true },
      { name: 'Participants', value: `${participants.length}`, inline: true },
      {
        name: 'Roster',
        value: participants.length ? participants.map((id) => `<@${id}>`).join('\n').slice(0, 1000) : 'No one has joined yet.',
      },
    );
}

function formatDuration(ms) {
  const totalMinutes = Math.floor(ms / 60000);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return `${hours}h ${minutes}m`;
}

module.exports = {
  baseEmbed,
  infractionEmbed,
  promotionEmbed,
  ticketPanelEmbed,
  shiftEmbed,
  massShiftEmbed,
  formatDuration,
};
