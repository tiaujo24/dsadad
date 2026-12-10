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

export const kickCommand: Command = {
  data: new SlashCommandBuilder()
    .setName('kick')
    .setDescription('Expulsa um utilizador do servidor.')
    .setDefaultMemberPermissions(PermissionFlagsBits.KickMembers)
    .addUserOption((opt) =>
      opt.setName('target').setDescription('O membro a ser expulso').setRequired(true)
    )
    .addStringOption((opt) =>
      opt.setName('reason').setDescription('Motivo da expulsão').setRequired(false)
    ),
  description: 'Expulsa um membro do servidor com verificação de hierarquia.',

  async executeSlash(interaction: ChatInputCommandInteraction) {
    if (!interaction.guild || !interaction.member) {
      await interaction.reply({ content: 'Este comando só pode ser usado num servidor.', ephemeral: true });
      return;
    }

    const targetUser = interaction.options.getUser('target', true);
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

    try {
      await targetMember.kick(reason);

      logQueue.enqueue({
        category: 'moderation',
        event_type: 'member_kick',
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
        .setColor(0xf97316)
        .setTitle('👢 Membro Expulso')
        .setDescription(`**Alvo:** ${targetUser.tag} (\`${targetUser.id}\`)\n**Moderador:** ${interaction.user.tag}\n**Motivo:** ${reason}`)
        .setTimestamp();

      await interaction.reply({ embeds: [embed] });
    } catch (err: any) {
      await interaction.reply({ content: `❌ Falha ao expulsar membro: ${err.message}`, ephemeral: true });
    }
  },

  async executePrefix(message: Message, args: string[]) {
    if (!message.guild || !message.member) return;

    if (!message.member.permissions.has(PermissionFlagsBits.KickMembers)) {
      await message.reply('❌ Não tens permissão para expulsar membros.');
      return;
    }

    if (args.length === 0) {
      await message.reply('Uso: `!kick <@membro/id> [motivo]`');
      return;
    }

    const targetId = args[0].replace(/[^0-9]/g, '');
    const reason = args.slice(1).join(' ') || 'Nenhum motivo especificado';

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

    try {
      await targetMember.kick(reason);

      logQueue.enqueue({
        category: 'moderation',
        event_type: 'member_kick',
        guild_id: message.guild.id,
        user_id: targetMember.user.id,
        user_name: targetMember.user.tag || targetMember.user.username,
        user_avatar_url: targetMember.user.displayAvatarURL(),
        actor_id: message.author.id,
        actor_name: message.author.tag || message.author.username,
        occurred_at: new Date().toISOString(),
        payload: {
          reason,
          action_method: 'prefix_command',
        },
      });

      const embed = new EmbedBuilder()
        .setColor(0xf97316)
        .setTitle('👢 Membro Expulso')
        .setDescription(`**Alvo:** ${targetMember.user.tag} (\`${targetMember.user.id}\`)\n**Moderador:** ${message.author.tag}\n**Motivo:** ${reason}`)
        .setTimestamp();

      await message.reply({ embeds: [embed] });
    } catch (err: any) {
      await message.reply(`❌ Falha ao expulsar membro: ${err.message}`);
    }
  },
};
