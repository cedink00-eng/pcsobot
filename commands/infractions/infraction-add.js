const { SlashCommandBuilder, PermissionFlagsBits, ChannelType } = require('discord.js');
const crypto = require('crypto');
const config = require('../../config');
const { Infractions } = require('../../utils/database');
const { infractionEmbed } = require('../../utils/embeds');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('infraction-add')
    .setDescription('Issue an infraction to a deputy')
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers)
    .addUserOption((opt) => opt.setName('deputy').setDescription('The deputy receiving the infraction').setRequired(true))
    .addStringOption((opt) =>
      opt
        .setName('type')
        .setDescription('Infraction type')
        .setRequired(true)
        .addChoices(...config.infractionTypes.map((t) => ({ name: t.name, value: t.name }))),
    )
    .addStringOption((opt) => opt.setName('reason').setDescription('Reason for the infraction').setRequired(true)),

  async execute(interaction) {
    const deputy = interaction.options.getUser('deputy');
    const typeName = interaction.options.getString('type');
    const reason = interaction.options.getString('reason');
    const typeInfo = config.infractionTypes.find((t) => t.name === typeName);
    const points = typeInfo ? typeInfo.points : 1;

    const record = Infractions.add({
      id: crypto.randomUUID().slice(0, 8),
      userId: deputy.id,
      issuedBy: interaction.user.id,
      type: typeName,
      points,
      reason,
      timestamp: Date.now(),
    });

    const embed = infractionEmbed({ officer: deputy, issuer: interaction.user, type: typeName, points, reason, id: record.id });

    await interaction.reply({ embeds: [embed] });

    if (config.channels.infractionLog) {
      const logChannel = interaction.guild.channels.cache.get(config.channels.infractionLog);
      if (logChannel && logChannel.type === ChannelType.GuildText) {
        await logChannel.send({ embeds: [embed] });
      }
    }

    try {
      await deputy.send({ embeds: [embed] });
    } catch {
      // User has DMs closed; ignore silently.
    }
  },
};
