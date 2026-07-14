const { SlashCommandBuilder, ChannelType } = require('discord.js');
const config = require('../../config');
const { Shifts } = require('../../utils/database');
const { shiftEmbed } = require('../../utils/embeds');

module.exports = {
  data: new SlashCommandBuilder().setName('shift-end').setDescription('Clock out and end your duty shift'),

  async execute(interaction) {
    const ended = Shifts.endActive(interaction.user.id, Date.now());

    if (!ended) {
      await interaction.reply({ content: "You don't have an active shift.", ephemeral: true });
      return;
    }

    if (config.roles.onDuty) {
      const member = await interaction.guild.members.fetch(interaction.user.id).catch(() => null);
      if (member) await member.roles.remove(config.roles.onDuty).catch(() => null);
    }

    const embed = shiftEmbed({ user: interaction.user, action: 'ended', duration: ended.durationMs });
    await interaction.reply({ embeds: [embed] });

    if (config.channels.shiftLog) {
      const logChannel = interaction.guild.channels.cache.get(config.channels.shiftLog);
      if (logChannel && logChannel.type === ChannelType.GuildText) {
        await logChannel.send({ embeds: [embed] });
      }
    }
  },
};
