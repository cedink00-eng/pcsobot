const { SlashCommandBuilder, PermissionFlagsBits, ChannelType } = require('discord.js');
const config = require('../../config');
const { Promotions } = require('../../utils/database');
const { promotionEmbed } = require('../../utils/embeds');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('promote')
    .setDescription('Promote a deputy to a new rank')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageRoles)
    .addUserOption((opt) => opt.setName('deputy').setDescription('The deputy being promoted').setRequired(true))
    .addStringOption((opt) => opt.setName('rank').setDescription('New rank name').setRequired(true))
    .addRoleOption((opt) => opt.setName('new_role').setDescription('Role to assign for the new rank').setRequired(false))
    .addRoleOption((opt) => opt.setName('old_role').setDescription('Previous rank role to remove').setRequired(false))
    .addStringOption((opt) => opt.setName('reason').setDescription('Reason / notes for the promotion').setRequired(false)),

  async execute(interaction) {
    const deputy = interaction.options.getUser('deputy');
    const rank = interaction.options.getString('rank');
    const reason = interaction.options.getString('reason');
    const newRole = interaction.options.getRole('new_role');
    const oldRole = interaction.options.getRole('old_role');

    const member = await interaction.guild.members.fetch(deputy.id).catch(() => null);

    if (member) {
      if (newRole) await member.roles.add(newRole).catch(() => null);
      if (oldRole) await member.roles.remove(oldRole).catch(() => null);
    }

    Promotions.add({
      userId: deputy.id,
      issuedBy: interaction.user.id,
      rank,
      reason,
      timestamp: Date.now(),
    });

    const embed = promotionEmbed({ officer: deputy, issuer: interaction.user, rank, reason });

    await interaction.reply({ embeds: [embed] });

    if (config.channels.promotionLog) {
      const logChannel = interaction.guild.channels.cache.get(config.channels.promotionLog);
      if (logChannel && logChannel.type === ChannelType.GuildText) {
        await logChannel.send({ embeds: [embed] });
      }
    }

    try {
      await deputy.send({ embeds: [embed] });
    } catch {
      // DMs closed; ignore.
    }
  },
};
