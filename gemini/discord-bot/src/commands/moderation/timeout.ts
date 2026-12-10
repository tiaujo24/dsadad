import {
  ChatInputCommandInteraction,
  Message,
  SlashCommandBuilder,
  PermissionFlagsBits,
  EmbedBuilder,
} from 'discord.js';
import { Command } from '../../types/command';
import { checkHierarchy } from '../../utils/hierarchy';
import { logQueue } from '../../services/logQueue';

export const timeoutCommand: Command = {
  data: new SlashCommandBuilder()
    .setName('timeout')
    .setDescription('Aplica timeout (silencia temporariamente) a um membro.')
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers)
    .addUserOption((opt) =>
      opt.setName('target').setDescription('Membro a ser silenciado').setRequired(true)
    )
    .addIntegerOption((opt) =>
      opt.setName('minutes').setDescription('Duração do timeout em minutos').setRequired(true).setMinValue(1).setMaxValue(40320)
    )
    .addStringOption((opt) =>
      opt.setName('reason').setDescription('Motivo do timeout').setRequired(false)
    ),
  description: 'Silencia temporariamente um membro.',

  async executeSlash(interaction: ChatInputCommandInteraction) {
    if (!interaction.guild || !interaction.member) {
      await interaction.reply({ content: 'Este comando só pode ser usado num servidor.', ephemeral: true });
      return;
    }

    const targetUser = interaction.options.getUser('target', true);
    const minutes = interaction.options.getInteger('minutes', true);
    const reason = interaction.options.getString('reason') || 'Nenhum motivo especificado';

    const targetMember = await interaction.guild.members.fetch(targetUser.id).catch(() => null);
    const modMember = await interaction.guild.members.fetch(interaction.user.id);

    if (!targetMember) {
      await interaction.reply({ content: '❌ O utilizador não se encontra no servidor.', ephemeral: true });
      return;
    }

    const hierarchy = checkHierarchy(modMember, targetMember);
    if (!hierarchy.canExecute) {
      await interaction.reply({ content: `❌ Erro de Hierarquia: ${hierarchy.reason}`, ephemeral: true });
      return;
    }

    const durationMs = minutes * 60 * 1000;

    try {
      await targetMember.timeout(durationMs, reason);

      logQueue.enqueue({
        category: 'moderation',
        event_type: 'member_timeout',
        guild_id: interaction.guild.id,
        user_id: targetUser.id,
        user_name: targetUser.tag || targetUser.username,
        user_avatar_url: targetUser.displayAvatarURL(),
        actor_id: interaction.user.id,
        actor_name: interaction.user.tag || interaction.user.username,
        occurred_at: new Date().toISOString(),
        payload: {
          duration_minutes: minutes,
          duration_ms: durationMs,
          timeout_until: new Date(Date.now() + durationMs).toISOString(),
          reason,
          action_method: 'slash_command',
        },
      });

      const embed = new EmbedBuilder()
        .setColor(0xeab308)
        .setTitle('⏳ Membro Silenciado (Timeout)')
        .setDescription(`**Alvo:** ${targetUser.tag} (\`${targetUser.id}\`)\n**Moderador:** ${interaction.user.tag}\n**Duração:** ${minutes} minuto(s)\n**Motivo:** ${reason}`)
        .setTimestamp();

      await interaction.reply({ embeds: [embed] });
    } catch (err: any) {
      await interaction.reply({ content: `❌ Falha ao aplicar timeout: ${err.message}`, ephemeral: true });
    }
  },

  async executePrefix(message: Message, args: string[]) {
    if (!message.guild || !message.member) return;

    if (!message.member.permissions.has(PermissionFlagsBits.ModerateMembers)) {
      await message.reply('❌ Não tens permissão para aplicar timeout a membros.');
      return;
    }

    if (args.length < 2) {
      await message.reply('Uso: `!timeout <@membro/id> <minutos> [motivo]`');
      return;
    }

    const targetId = args[0].replace(/[^0-9]/g, '');
    const minutes = parseInt(args[1], 10);
    const reason = args.slice(2).join(' ') || 'Nenhum motivo especificado';

    if (isNaN(minutes) || minutes <= 0) {
      await message.reply('❌ A duração em minutos deve ser um número inteiro positivo.');
      return;
    }

    const targetMember = await message.guild.members.fetch(targetId).catch(() => null);
    if (!targetMember) {
      await message.reply('❌ Membro não encontrado no servidor.');
      return;
    }

    const hierarchy = checkHierarchy(message.member, targetMember);
    if (!hierarchy.canExecute) {
      await message.reply(`❌ Erro de Hierarquia: ${hierarchy.reason}`);
      return;
    }

    const durationMs = minutes * 60 * 1000;

    try {
      await targetMember.timeout(durationMs, reason);

      logQueue.enqueue({
        category: 'moderation',
        event_type: 'member_timeout',
        guild_id: message.guild.id,
        user_id: targetMember.user.id,
        user_name: targetMember.user.tag || targetMember.user.username,
        user_avatar_url: targetMember.user.displayAvatarURL(),
        actor_id: message.author.id,
        actor_name: message.author.tag || message.author.username,
        occurred_at: new Date().toISOString(),
        payload: {
          duration_minutes: minutes,
          duration_ms: durationMs,
          timeout_until: new Date(Date.now() + durationMs).toISOString(),
          reason,
          action_method: 'prefix_command',
        },
      });

      const embed = new EmbedBuilder()
        .setColor(0xeab308)
        .setTitle('⏳ Membro Silenciado (Timeout)')
        .setDescription(`**Alvo:** ${targetMember.user.tag} (\`${targetMember.user.id}\`)\n**Moderador:** ${message.author.tag}\n**Duração:** ${minutes} minuto(s)\n**Motivo:** ${reason}`)
        .setTimestamp();

      await message.reply({ embeds: [embed] });
    } catch (err: any) {
      await message.reply(`❌ Falha ao aplicar timeout: ${err.message}`);
    }
  },
};
