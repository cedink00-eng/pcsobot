const { SlashCommandBuilder } = require('discord.js');
const { Infractions } = require('../../utils/database');
const { baseEmbed } = require('../../utils/embeds');
const config = require('../../config');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('infraction-view')
    .setDescription("View a deputy's infraction history")
    .addUserOption((opt) => opt.setName('deputy').setDescription('The deputy to look up').setRequired(true)),

  async execute(interaction) {
    const deputy = interaction.options.getUser('deputy');
    const records = Infractions.forUser(deputy.id).sort((a, b) => b.timestamp - a.timestamp);

    if (records.length === 0) {
      await interaction.reply({ content: `${deputy} has a clean record. No infractions on file.`, ephemeral: true });
      return;
    }

    const totalPoints = records.reduce((sum, r) => sum + r.points, 0);

    const embed = baseEmbed(config.colors.alertRed)
      .setTitle(`Infraction History — ${deputy.username}`)
      .setDescription(`Total active points: **${totalPoints}**`)
      .addFields(
        records.slice(0, 15).map((r) => ({
          name: `${r.type} — \`${r.id}\``,
          value: `Points: ${r.points} | Issued by <@${r.issuedBy}> | <t:${Math.floor(r.timestamp / 1000)}:R>\nReason: ${r.reason}`,
        })),
      );

    await interaction.reply({ embeds: [embed], ephemeral: true });
  },
};
