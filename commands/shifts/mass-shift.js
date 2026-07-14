const {
  SlashCommandBuilder,
  PermissionFlagsBits,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  ChannelType,
} = require('discord.js');
const crypto = require('crypto');
const config = require('../../config');
const { MassShifts } = require('../../utils/database');
const { massShiftEmbed } = require('../../utils/embeds');

function joinRow(disabled = false) {
  return new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId('pcso_massshift_join')
      .setLabel('Join Mass Shift')
      .setStyle(ButtonStyle.Success)
      .setDisabled(disabled),
    new ButtonBuilder()
      .setCustomId('pcso_massshift_leave')
      .setLabel('Leave')
      .setStyle(ButtonStyle.Secondary)
      .setDisabled(disabled),
  );
}

module.exports = {
  data: new SlashCommandBuilder()
    .setName('mass-shift')
    .setDescription('Manage a server-wide mass shift event')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageRoles)
    .addSubcommand((sub) =>
      sub
        .setName('start')
        .setDescription('Start a mass shift and ping on-duty deputies')
        .addStringOption((opt) => opt.setName('reason').setDescription('Why the mass shift is being called').setRequired(false)),
    )
    .addSubcommand((sub) => sub.setName('end').setDescription('End the currently active mass shift'))
    .addSubcommand((sub) => sub.setName('status').setDescription('Check the currently active mass shift')),

  async execute(interaction) {
    const sub = interaction.options.getSubcommand();

    if (sub === 'start') {
      const active = MassShifts.getActive();
      if (active) {
        await interaction.reply({ content: 'A mass shift is already active. End it first with `/mass-shift end`.', ephemeral: true });
        return;
      }

      const reason = interaction.options.getString('reason');
      const record = MassShifts.add({
        id: crypto.randomUUID().slice(0, 8),
        hostedBy: interaction.user.id,
        reason,
        participants: [],
        startedAt: Date.now(),
        endedAt: null,
      });

      const embed = massShiftEmbed({ host: interaction.user, reason, participants: [], status: 'active' });
      const pingContent = config.roles.onDuty ? `<@&${config.roles.onDuty}>` : '@here';

      const channel = config.channels.massShiftAnnounce
        ? interaction.guild.channels.cache.get(config.channels.massShiftAnnounce)
        : interaction.channel;

      const target = channel && channel.type === ChannelType.GuildText ? channel : interaction.channel;
      const sent = await target.send({ content: pingContent, embeds: [embed], components: [joinRow()] });

      MassShifts.update(record.id, { messageId: sent.id, channelId: target.id });

      if (target.id !== interaction.channel.id) {
        await interaction.reply({ content: `Mass shift started in <#${target.id}>.`, ephemeral: true });
      } else {
        await interaction.reply({ content: 'Mass shift started.', ephemeral: true });
      }
      return;
    }

    if (sub === 'end') {
      const active = MassShifts.getActive();
      if (!active) {
        await interaction.reply({ content: 'There is no active mass shift.', ephemeral: true });
        return;
      }

      MassShifts.update(active.id, { endedAt: Date.now() });

      const embed = massShiftEmbed({
        host: await interaction.client.users.fetch(active.hostedBy),
        reason: active.reason,
        participants: active.participants,
        status: 'ended',
      });

      if (active.channelId && active.messageId) {
        const channel = interaction.guild.channels.cache.get(active.channelId);
        if (channel) {
          const msg = await channel.messages.fetch(active.messageId).catch(() => null);
          if (msg) await msg.edit({ embeds: [embed], components: [joinRow(true)] }).catch(() => null);
        }
      }

      await interaction.reply({ embeds: [embed] });
      return;
    }

    if (sub === 'status') {
      const active = MassShifts.getActive();
      if (!active) {
        await interaction.reply({ content: 'There is no active mass shift.', ephemeral: true });
        return;
      }
      const embed = massShiftEmbed({
        host: await interaction.client.users.fetch(active.hostedBy),
        reason: active.reason,
        participants: active.participants,
        status: 'active',
      });
      await interaction.reply({ embeds: [embed], ephemeral: true });
    }
  },
};
