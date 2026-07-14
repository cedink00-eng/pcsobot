const { SlashCommandBuilder, PermissionFlagsBits, ActionRowBuilder, StringSelectMenuBuilder } = require('discord.js');
const config = require('../../config');
const { ticketPanelEmbed } = require('../../utils/embeds');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('ticket-panel')
    .setDescription('Post the support ticket panel in this channel')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels),

  async execute(interaction) {
    const menu = new StringSelectMenuBuilder()
      .setCustomId('pcso_ticket_select')
      .setPlaceholder('Select a ticket category...')
      .addOptions(
        config.ticketCategories.map((cat) => ({
          label: cat.label,
          value: cat.id,
          description: cat.description,
          emoji: cat.emoji,
        })),
      );

    const row = new ActionRowBuilder().addComponents(menu);

    await interaction.channel.send({ embeds: [ticketPanelEmbed()], components: [row] });
    await interaction.reply({ content: 'Ticket panel posted.', ephemeral: true });
  },
};
