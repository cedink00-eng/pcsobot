const {
  ChannelType,
  PermissionFlagsBits,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
} = require('discord.js');
const config = require('../config');
const { Tickets, MassShifts } = require('../utils/database');
const { baseEmbed } = require('../utils/embeds');

module.exports = {
  name: 'interactionCreate',
  async execute(interaction) {
    if (interaction.isChatInputCommand()) {
      const command = interaction.client.commands.get(interaction.commandName);
      if (!command) return;
      try {
        await command.execute(interaction);
      } catch (err) {
        console.error(`Error executing ${interaction.commandName}:`, err);
        const payload = { content: 'Something went wrong running that command.', ephemeral: true };
        if (interaction.replied || interaction.deferred) {
          await interaction.followUp(payload).catch(() => null);
        } else {
          await interaction.reply(payload).catch(() => null);
        }
      }
      return;
    }

    if (interaction.isStringSelectMenu() && interaction.customId === 'pcso_ticket_select') {
      await handleTicketCreate(interaction);
      return;
    }

    if (interaction.isButton() && interaction.customId === 'pcso_massshift_join') {
      await handleMassShiftJoin(interaction);
      return;
    }

    if (interaction.isButton() && interaction.customId === 'pcso_massshift_leave') {
      await handleMassShiftLeave(interaction);
      return;
    }

    if (interaction.isButton() && interaction.customId === 'pcso_ticket_close_button') {
      await handleTicketCloseButton(interaction);
      return;
    }
  },
};

async function handleTicketCreate(interaction) {
  const categoryId = interaction.values[0];
  const category = config.ticketCategories.find((c) => c.id === categoryId);
  if (!category) {
    await interaction.reply({ content: 'Unknown ticket category.', ephemeral: true });
    return;
  }

  const existing = Tickets.all().find(
    (t) => t.openedBy === interaction.user.id && t.category === categoryId && !t.closedAt,
  );
  if (existing) {
    await interaction.reply({ content: `You already have an open ticket: <#${existing.channelId}>`, ephemeral: true });
    return;
  }

  await interaction.deferReply({ ephemeral: true });

  const overwrites = [
    { id: interaction.guild.roles.everyone.id, deny: [PermissionFlagsBits.ViewChannel] },
    {
      id: interaction.user.id,
      allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ReadMessageHistory],
    },
  ];
  if (config.roles.supportStaff) {
    overwrites.push({
      id: config.roles.supportStaff,
      allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ReadMessageHistory],
    });
  }

  const channel = await interaction.guild.channels.create({
    name: `${category.id}-${interaction.user.username}`.slice(0, 90),
    type: ChannelType.GuildText,
    parent: config.channels.ticketCategory || undefined,
    permissionOverwrites: overwrites,
  });

  Tickets.add({
    channelId: channel.id,
    openedBy: interaction.user.id,
    category: categoryId,
    createdAt: Date.now(),
    closedAt: null,
  });

  const closeRow = new ActionRowBuilder().addComponents(
    new ButtonBuilder().setCustomId('pcso_ticket_close_button').setLabel('Close Ticket').setStyle(ButtonStyle.Danger),
  );

  const supportPing = config.roles.supportStaff ? `<@&${config.roles.supportStaff}>` : '';

  await channel.send({
    content: `${interaction.user} ${supportPing}`.trim(),
    embeds: [
      baseEmbed(config.colors.sheriffGreen)
        .setTitle(`${category.emoji} ${category.label}`)
        .setDescription(`Thanks for reaching out, ${interaction.user}. A staff member will be with you shortly.\n\n${category.description}`),
    ],
    components: [closeRow],
  });

  await interaction.editReply({ content: `Ticket created: ${channel}` });
}

async function handleTicketCloseButton(interaction) {
  const ticket = Tickets.getByChannel(interaction.channel.id);
  if (!ticket) {
    await interaction.reply({ content: 'This channel is not a ticket.', ephemeral: true });
    return;
  }

  Tickets.update(interaction.channel.id, { closedAt: Date.now(), closedBy: interaction.user.id });

  await interaction.reply({
    embeds: [
      baseEmbed(config.colors.alertRed)
        .setTitle('🔒 Ticket Closing')
        .setDescription(`Closed by ${interaction.user}. This channel will be deleted shortly.`),
    ],
  });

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
            ),
        ],
      });
    }
  }

  setTimeout(() => {
    interaction.channel.delete().catch(() => null);
  }, 10_000);
}

async function handleMassShiftJoin(interaction) {
  const active = MassShifts.getActive();
  if (!active) {
    await interaction.reply({ content: 'This mass shift has ended.', ephemeral: true });
    return;
  }

  if (!active.participants.includes(interaction.user.id)) {
    active.participants.push(interaction.user.id);
    MassShifts.update(active.id, { participants: active.participants });
  }

  await refreshMassShiftEmbed(interaction, active);
  await interaction.reply({ content: "You've joined the mass shift. Thank you for your service!", ephemeral: true });
}

async function handleMassShiftLeave(interaction) {
  const active = MassShifts.getActive();
  if (!active) {
    await interaction.reply({ content: 'This mass shift has ended.', ephemeral: true });
    return;
  }

  const updated = active.participants.filter((id) => id !== interaction.user.id);
  MassShifts.update(active.id, { participants: updated });
  active.participants = updated;

  await refreshMassShiftEmbed(interaction, active);
  await interaction.reply({ content: "You've left the mass shift.", ephemeral: true });
}

async function refreshMassShiftEmbed(interaction, active) {
  const { massShiftEmbed } = require('../utils/embeds');
  const host = await interaction.client.users.fetch(active.hostedBy).catch(() => interaction.user);
  const embed = massShiftEmbed({ host, reason: active.reason, participants: active.participants, status: 'active' });
  await interaction.message.edit({ embeds: [embed] }).catch(() => null);
}
