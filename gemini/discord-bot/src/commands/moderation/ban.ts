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

export const banCommand: Command = {
  data: new SlashCommandBuilder()
    .setName('ban')
    .setDescription('Bane um utilizador do servidor.')
    .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers)
    .addUserOption((opt) =>
      opt.setName('target').setDescription('O membro a ser banido').setRequired(true)
    )
    .addStringOption((opt) =>
      opt.setName('reason').setDescription('Motivo do banimento').setRequired(false)
    ),
  description: 'Bane um membro do servidor com verificação de hierarquia.',

  async executeSlash(interaction: ChatInputCommandInteraction) {
    if (!interaction.guild || !interaction.member) {
      await interaction.reply({ content: 'Este comando só pode ser usado num servidor.', ephemeral: true });
      return;
    }

    const targetUser = interaction.options.getUser('target', true);
    const reason = interaction.options.getString('reason') || 'Nenhum motivo especificado';
    const targetMember = await interaction.guild.members.fetch(targetUser.id).catch(() => null);
    const modMember = await interaction.guild.members.fetch(interaction.user.id);

    if (targetMember) {
      const hierarchy = checkHierarchy(modMember, targetMember);
      if (!hierarchy.canExecute) {
        await interaction.reply({ content: `❌ Erro de Hierarquia: ${hierarchy.reason}`, ephemeral: true });
        return;
      }
    }

    try {
      await interaction.guild.members.ban(targetUser.id, { reason });

      // Envia log para o Supabase
      logQueue.enqueue({
        category: 'moderation',
        event_type: 'member_ban',
        guild_id: interaction.guild.id,
        user_id: targetUser.id,
        user_name: targetUser.tag || targetUser.username,
        user_avatar_url: targetUser.displayAvatarURL(),
        actor_id: interaction.user.id,
        actor_name: interaction.user.tag || interaction.user.username,
        occurred_at: new Date().toISOString(),
        payload: {
          reason,
          action_method: 'slash_command',
        },
      });

      const embed = new EmbedBuilder()
        .setColor(0xef4444)
        .setTitle('🔨 Membro Banido')
        .setDescription(`**Alvo:** ${targetUser.tag} (\`${targetUser.id}\`)\n**Moderador:** ${interaction.user.tag}\n**Motivo:** ${reason}`)
        .setTimestamp();

      await interaction.reply({ embeds: [embed] });
    } catch (err: any) {
      await interaction.reply({ content: `❌ Falha ao banir membro: ${err.message}`, ephemeral: true });
    }
  },

  async executePrefix(message: Message, args: string[]) {
    if (!message.guild || !message.member) return;

    if (!message.member.permissions.has(PermissionFlagsBits.BanMembers)) {
      await message.reply('❌ Não tens permissão para banir membros.');
      return;
    }

    if (args.length === 0) {
      await message.reply('Uso: `!ban <@membro/id> [motivo]`');
      return;
    }

    const targetId = args[0].replace(/[^0-9]/g, '');
    const reason = args.slice(1).join(' ') || 'Nenhum motivo especificado';

    const targetUser = await message.client.users.fetch(targetId).catch(() => null);
    if (!targetUser) {
      await message.reply('❌ Utilizador inválido ou não encontrado.');
      return;
    }

    const targetMember = await message.guild.members.fetch(targetId).catch(() => null);
    if (targetMember) {
      const hierarchy = checkHierarchy(message.member, targetMember);
      if (!hierarchy.canExecute) {
        await message.reply(`❌ Erro de Hierarquia: ${hierarchy.reason}`);
        return;
      }
    }

    try {
      await message.guild.members.ban(targetId, { reason });

      logQueue.enqueue({
        category: 'moderation',
        event_type: 'member_ban',
        guild_id: message.guild.id,
        user_id: targetUser.id,
        user_name: targetUser.tag || targetUser.username,
        user_avatar_url: targetUser.displayAvatarURL(),
        actor_id: message.author.id,
        actor_name: message.author.tag || message.author.username,
        occurred_at: new Date().toISOString(),
        payload: {
          reason,
          action_method: 'prefix_command',
        },
      });

      const embed = new EmbedBuilder()
        .setColor(0xef4444)
        .setTitle('🔨 Membro Banido')
        .setDescription(`**Alvo:** ${targetUser.tag} (\`${targetUser.id}\`)\n**Moderador:** ${message.author.tag}\n**Motivo:** ${reason}`)
        .setTimestamp();

      await message.reply({ embeds: [embed] });
    } catch (err: any) {
      await message.reply(`❌ Falha ao banir membro: ${err.message}`);
    }
  },
};
