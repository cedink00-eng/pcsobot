const { SlashCommandBuilder } = require('discord.js');
const { Tickets } = require('../../utils/database');
const { baseEmbed } = require('../../utils/embeds');
const config = require('../../config');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('ticket-close')
    .setDescription('Close the current ticket channel')
    .addStringOption((opt) => opt.setName('reason').setDescription('Reason for closing').setRequired(false)),

  async execute(interaction) {
    const ticket = Tickets.getByChannel(interaction.channel.id);

    if (!ticket) {
      await interaction.reply({ content: 'This channel is not a ticket.', ephemeral: true });
      return;
    }

    const reason = interaction.options.getString('reason') || 'No reason provided';
    Tickets.update(interaction.channel.id, { closedAt: Date.now(), closedBy: interaction.user.id, closeReason: reason });

    const embed = baseEmbed(config.colors.alertRed)
      .setTitle('🔒 Ticket Closed')
      .addFields(
        { name: 'Closed By', value: `<@${interaction.user.id}>`, inline: true },
        { name: 'Reason', value: reason },
      );

    await interaction.reply({ embeds: [embed] });

    if (config.channels.ticketLog) {
      const logChannel = interaction.guild.channels.cache.get(config.channels.ticketLog);
      if (logChannel) {
        await logChannel.send({
          embeds: [
            baseEmbed(config.colors.deputyTan)
              .setTitle('Ticket Log')
              .addFields(
                { name: 'Ticket', value: `#${interaction.channel.name}`, inline: true },
                { name: 'Opened By', value: `<@${ticket.openedBy}>`, inline: true },
                { name: 'Closed By', value: `<@${interaction.user.id}>`, inline: true },
                { name: 'Reason', value: reason },
              ),
          ],
        });
      }
    }

    setTimeout(() => {
      interaction.channel.delete().catch(() => null);
    }, 10_000);
  },
};
