const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { Infractions } = require('../../utils/database');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('infraction-remove')
    .setDescription('Remove an infraction by its ID')
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers)
    .addStringOption((opt) => opt.setName('id').setDescription('Infraction ID').setRequired(true)),

  async execute(interaction) {
    const id = interaction.options.getString('id');
    const removed = Infractions.removeById(id);

    if (!removed) {
      await interaction.reply({ content: `No infraction found with ID \`${id}\`.`, ephemeral: true });
      return;
    }

    await interaction.reply({ content: `Removed infraction \`${id}\` (${removed.type}) from <@${removed.userId}>.` });
  },
};
