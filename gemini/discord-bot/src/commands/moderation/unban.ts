import {
  ChatInputCommandInteraction,
  Message,
  SlashCommandBuilder,
  PermissionFlagsBits,
  EmbedBuilder,
} from 'discord.js';
import { Command } from '../../types/command';
import { logQueue } from '../../services/logQueue';

export const unbanCommand: Command = {
  data: new SlashCommandBuilder()
    .setName('unban')
    .setDescription('Remove o banimento de um utilizador pelo seu ID.')
    .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers)
    .addStringOption((opt) =>
      opt.setName('userid').setDescription('ID do utilizador banido').setRequired(true)
    )
    .addStringOption((opt) =>
      opt.setName('reason').setDescription('Motivo do desbanimento').setRequired(false)
    ),
  description: 'Desbane um utilizador do servidor.',

  async executeSlash(interaction: ChatInputCommandInteraction) {
    if (!interaction.guild) {
      await interaction.reply({ content: 'Este comando só pode ser usado num servidor.', ephemeral: true });
      return;
    }

    const userId = interaction.options.getString('userid', true).trim();
    const reason = interaction.options.getString('reason') || 'Desbanimento manual';

    try {
      const banInfo = await interaction.guild.bans.fetch(userId).catch(() => null);
      if (!banInfo) {
        await interaction.reply({ content: '❌ Esse ID não consta na lista de utilizadores banidos deste servidor.', ephemeral: true });
        return;
      }

      await interaction.guild.members.unban(userId, reason);

      logQueue.enqueue({
        category: 'moderation',
        event_type: 'member_unban',
        guild_id: interaction.guild.id,
        user_id: banInfo.user.id,
        user_name: banInfo.user.tag || banInfo.user.username,
        user_avatar_url: banInfo.user.displayAvatarURL(),
        actor_id: interaction.user.id,
        actor_name: interaction.user.tag || interaction.user.username,
        occurred_at: new Date().toISOString(),
        payload: {
          reason,
          action_method: 'slash_command',
        },
      });

      const embed = new EmbedBuilder()
        .setColor(0x22c55e)
        .setTitle('✅ Membro Desbanido')
        .setDescription(`**Alvo:** ${banInfo.user.tag} (\`${banInfo.user.id}\`)\n**Moderador:** ${interaction.user.tag}\n**Motivo:** ${reason}`)
        .setTimestamp();

      await interaction.reply({ embeds: [embed] });
    } catch (err: any) {
      await interaction.reply({ content: `❌ Falha ao desbanir utilizador: ${err.message}`, ephemeral: true });
    }
  },

  async executePrefix(message: Message, args: string[]) {
    if (!message.guild || !message.member) return;

    if (!message.member.permissions.has(PermissionFlagsBits.BanMembers)) {
      await message.reply('❌ Não tens permissão para desbanir membros.');
      return;
    }

    if (args.length === 0) {
      await message.reply('Uso: `!unban <id_do_utilizador> [motivo]`');
      return;
    }

    const userId = args[0].replace(/[^0-9]/g, '');
    const reason = args.slice(1).join(' ') || 'Desbanimento manual via prefixo';

    try {
      const banInfo = await message.guild.bans.fetch(userId).catch(() => null);
      if (!banInfo) {
        await message.reply('❌ Esse ID não se encontra na lista de banimentos deste servidor.');
        return;
      }

      await message.guild.members.unban(userId, reason);

      logQueue.enqueue({
        category: 'moderation',
        event_type: 'member_unban',
        guild_id: message.guild.id,
        user_id: banInfo.user.id,
        user_name: banInfo.user.tag || banInfo.user.username,
        user_avatar_url: banInfo.user.displayAvatarURL(),
        actor_id: message.author.id,
        actor_name: message.author.tag || message.author.username,
        occurred_at: new Date().toISOString(),
        payload: {
          reason,
          action_method: 'prefix_command',
        },
      });

      const embed = new EmbedBuilder()
        .setColor(0x22c55e)
        .setTitle('✅ Membro Desbanido')
        .setDescription(`**Alvo:** ${banInfo.user.tag} (\`${banInfo.user.id}\`)\n**Moderador:** ${message.author.tag}\n**Motivo:** ${reason}`)
        .setTimestamp();

      await message.reply({ embeds: [embed] });
    } catch (err: any) {
      await message.reply(`❌ Falha ao desbanir utilizador: ${err.message}`);
    }
  },
};
