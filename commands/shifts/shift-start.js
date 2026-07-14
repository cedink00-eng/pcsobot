const { SlashCommandBuilder, ChannelType } = require('discord.js');
const config = require('../../config');
const { Shifts } = require('../../utils/database');
const { shiftEmbed } = require('../../utils/embeds');

module.exports = {
  data: new SlashCommandBuilder().setName('shift-start').setDescription('Clock in and start your duty shift'),

  async execute(interaction) {
    const existing = Shifts.getActiveForUser(interaction.user.id);
    if (existing) {
      await interaction.reply({ content: 'You already have an active shift. End it first with `/shift-end`.', ephemeral: true });
      return;
    }

    Shifts.add({ userId: interaction.user.id, startedAt: Date.now(), endedAt: null });

    if (config.roles.onDuty) {
      const member = await interaction.guild.members.fetch(interaction.user.id).catch(() => null);
      if (member) await member.roles.add(config.roles.onDuty).catch(() => null);
    }

    const embed = shiftEmbed({ user: interaction.user, action: 'started' });
    await interaction.reply({ embeds: [embed] });

    if (config.channels.shiftLog) {
      const logChannel = interaction.guild.channels.cache.get(config.channels.shiftLog);
      if (logChannel && logChannel.type === ChannelType.GuildText) {
        await logChannel.send({ embeds: [embed] });
      }
    }
  },
};
