import {
  ChatInputCommandInteraction,
  Message,
  SlashCommandBuilder,
  EmbedBuilder,
} from 'discord.js';
import { Command } from '../../types/command';

export const userinfoCommand: Command = {
  data: new SlashCommandBuilder()
    .setName('userinfo')
    .setDescription('Exibe detalhes e estatísticas de um utilizador.')
    .addUserOption((opt) =>
      opt.setName('target').setDescription('Utilizador a inspecionar').setRequired(false)
    ),
  description: 'Mostra informações sobre uma conta e respetiva presença no servidor.',

  async executeSlash(interaction: ChatInputCommandInteraction) {
    const targetUser = interaction.options.getUser('target') || interaction.user;
    const member = interaction.guild
      ? await interaction.guild.members.fetch(targetUser.id).catch(() => null)
      : null;

    const embed = new EmbedBuilder()
      .setColor(0x3b82f6)
      .setTitle(`Informações de ${targetUser.tag}`)
      .setThumbnail(targetUser.displayAvatarURL({ size: 256 }))
      .addFields(
        { name: '🆔 ID', value: targetUser.id, inline: true },
        { name: '🤖 Bot?', value: targetUser.bot ? 'Sim' : 'Não', inline: true },
        {
          name: '📅 Conta Criada',
          value: `<t:${Math.floor(targetUser.createdTimestamp / 1000)}:R>`,
          inline: true,
        }
      );

    if (member) {
      const roles = member.roles.cache
        .filter((r) => r.id !== interaction.guildId)
        .map((r) => `<@&${r.id}>`)
        .slice(0, 15)
        .join(', ') || 'Nenhum cargo';

      embed.addFields(
        {
          name: '📥 Entrada no Servidor',
          value: member.joinedTimestamp ? `<t:${Math.floor(member.joinedTimestamp / 1000)}:R>` : 'Desconhecido',
          inline: true,
        },
        { name: '🏷️ Apelido', value: member.nickname || 'Nenhum', inline: true },
        { name: `🎭 Cargos (${member.roles.cache.size - 1})`, value: roles, inline: false }
      );
    }

    await interaction.reply({ embeds: [embed] });
  },

  async executePrefix(message: Message, args: string[]) {
    let targetUser = message.author;
    if (args.length > 0) {
      const id = args[0].replace(/[^0-9]/g, '');
      const fetched = await message.client.users.fetch(id).catch(() => null);
      if (fetched) targetUser = fetched;
    }

    const member = message.guild
      ? await message.guild.members.fetch(targetUser.id).catch(() => null)
      : null;

    const embed = new EmbedBuilder()
      .setColor(0x3b82f6)
      .setTitle(`Informações de ${targetUser.tag}`)
      .setThumbnail(targetUser.displayAvatarURL({ size: 256 }))
      .addFields(
        { name: '🆔 ID', value: targetUser.id, inline: true },
        { name: '🤖 Bot?', value: targetUser.bot ? 'Sim' : 'Não', inline: true },
        {
          name: '📅 Conta Criada',
          value: `<t:${Math.floor(targetUser.createdTimestamp / 1000)}:R>`,
          inline: true,
        }
      );

    if (member) {
      const roles = member.roles.cache
        .filter((r) => r.id !== message.guildId)
        .map((r) => `<@&${r.id}>`)
        .slice(0, 15)
        .join(', ') || 'Nenhum cargo';

      embed.addFields(
        {
          name: '📥 Entrada no Servidor',
          value: member.joinedTimestamp ? `<t:${Math.floor(member.joinedTimestamp / 1000)}:R>` : 'Desconhecido',
          inline: true,
        },
        { name: '🏷️ Apelido', value: member.nickname || 'Nenhum', inline: true },
        { name: `🎭 Cargos (${member.roles.cache.size - 1})`, value: roles, inline: false }
      );
    }

    await message.reply({ embeds: [embed] });
  },
};
