import {
  ChatInputCommandInteraction,
  Message,
  SlashCommandBuilder,
  PermissionFlagsBits,
  EmbedBuilder,
  TextChannel,
  NewsChannel,
  ThreadChannel,
  User,
} from 'discord.js';
import { Command } from '../../types/command';
import { logQueue } from '../../services/logQueue';

export const limparCommand: Command = {
  data: new SlashCommandBuilder()
    .setName('limpar')
    .setDescription('Comando de purga e limpeza de mensagens com filtros.')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages)
    .addSubcommand((sub) =>
      sub
        .setName('quantidade')
        .setDescription('Apaga uma quantidade específica de mensagens do canal atual.')
        .addIntegerOption((opt) =>
          opt
            .setName('valor')
            .setDescription('Número de mensagens a apagar (1 a 100)')
            .setMinValue(1)
            .setMaxValue(100)
            .setRequired(true)
        )
    )
    .addSubcommand((sub) =>
      sub
        .setName('usuario')
        .setDescription('Apaga mensagens escritas por um utilizador específico (membro, mod ou owner).')
        .addUserOption((opt) =>
          opt.setName('alvo').setDescription('Utilizador cujas mensagens serão apagadas').setRequired(true)
        )
        .addIntegerOption((opt) =>
          opt
            .setName('limite')
            .setDescription('Número de mensagens recentes a analisar (padrão: 50, máx: 100)')
            .setMinValue(1)
            .setMaxValue(100)
            .setRequired(false)
        )
    )
    .addSubcommand((sub) =>
      sub
        .setName('tudo')
        .setDescription('Apaga todas as mensagens do canal (membros, moderadores e bots, sem exceção).')
    ),
  description: 'Limpa mensagens do canal por quantidade, por utilizador específico ou purga total.',

  async executeSlash(interaction: ChatInputCommandInteraction) {
    if (!interaction.guild || !interaction.channel || !interaction.member) {
      await interaction.reply({ content: '❌ Este comando só pode ser usado em canais de texto de um servidor.', ephemeral: true });
      return;
    }

    const channel = interaction.channel;
    if (!('bulkDelete' in channel)) {
      await interaction.reply({ content: '❌ Não é possível apagar mensagens em massa neste tipo de canal.', ephemeral: true });
      return;
    }

    const subcommand = interaction.options.getSubcommand();
    await interaction.deferReply({ ephemeral: true });

    try {
      if (subcommand === 'quantidade') {
        const count = interaction.options.getInteger('valor', true);
        const deleted = await (channel as TextChannel).bulkDelete(count, true);

        logQueue.enqueue({
          category: 'moderation',
          event_type: 'channel_purge',
          guild_id: interaction.guild.id,
          channel_id: channel.id,
          channel_name: 'name' in channel ? channel.name : 'desconhecido',
          actor_id: interaction.user.id,
          actor_name: interaction.user.tag || interaction.user.username,
          occurred_at: new Date().toISOString(),
          payload: {
            variant: 'quantidade',
            requested_count: count,
            deleted_count: deleted.size,
            channel_id: channel.id,
            action_method: 'slash_command',
          },
        });

        const embed = new EmbedBuilder()
          .setColor(0x10b981)
          .setTitle('🧹 Limpeza Concluída')
          .setDescription(`Foram eliminadas com sucesso **${deleted.size}** mensagens do canal ${channel}.`)
          .setFooter({ text: 'Nota: Mensagens com mais de 14 dias não podem ser apagadas pelo Discord.' });

        await interaction.editReply({ embeds: [embed] });
        return;
      }

      if (subcommand === 'usuario') {
        const targetUser = interaction.options.getUser('alvo', true);
        const limit = interaction.options.getInteger('limite') || 50;

        const messages = await channel.messages.fetch({ limit });
        const userMessages = messages.filter((m) => m.author.id === targetUser.id);

        if (userMessages.size === 0) {
          await interaction.editReply({
            content: `ℹ️ Nenhuma mensagem de ${targetUser} foi encontrada nas últimas ${limit} mensagens deste canal.`,
          });
          return;
        }

        const deleted = await (channel as TextChannel).bulkDelete(userMessages, true);

        logQueue.enqueue({
          category: 'moderation',
          event_type: 'channel_purge',
          guild_id: interaction.guild.id,
          channel_id: channel.id,
          channel_name: 'name' in channel ? channel.name : 'desconhecido',
          user_id: targetUser.id,
          user_name: targetUser.tag || targetUser.username,
          user_avatar_url: targetUser.displayAvatarURL(),
          actor_id: interaction.user.id,
          actor_name: interaction.user.tag || interaction.user.username,
          occurred_at: new Date().toISOString(),
          payload: {
            variant: 'usuario',
            target_user_id: targetUser.id,
            target_user_name: targetUser.tag,
            scanned_limit: limit,
            deleted_count: deleted.size,
            channel_id: channel.id,
            action_method: 'slash_command',
          },
        });

        const embed = new EmbedBuilder()
          .setColor(0x10b981)
          .setTitle('🧹 Limpeza por Utilizador Concluída')
          .setDescription(`Foram eliminadas **${deleted.size}** mensagens de ${targetUser} neste canal.`)
          .setFooter({ text: 'Ação registada nos logs de moderação.' });

        await interaction.editReply({ embeds: [embed] });
        return;
      }

      if (subcommand === 'tudo') {
        // Purga geral: apaga até 100 mensagens recentes de todos (membros, moderadores e bots)
        const messages = await channel.messages.fetch({ limit: 100 });
        if (messages.size === 0) {
          await interaction.editReply({ content: 'ℹ️ O canal já se encontra limpo.' });
          return;
        }

        const deleted = await (channel as TextChannel).bulkDelete(messages, true);

        logQueue.enqueue({
          category: 'moderation',
          event_type: 'channel_purge',
          guild_id: interaction.guild.id,
          channel_id: channel.id,
          channel_name: 'name' in channel ? channel.name : 'desconhecido',
          actor_id: interaction.user.id,
          actor_name: interaction.user.tag || interaction.user.username,
          occurred_at: new Date().toISOString(),
          payload: {
            variant: 'tudo',
            deleted_count: deleted.size,
            scope: 'all_members_mods_and_bots',
            channel_id: channel.id,
            action_method: 'slash_command',
          },
        });

        const embed = new EmbedBuilder()
          .setColor(0xef4444)
          .setTitle('💥 Purga Total do Canal Concluída')
          .setDescription(`Todas as **${deleted.size}** mensagens recentes (de membros, moderadores e bots) foram removidas sem exceção.`)
          .setFooter({ text: 'Nota: A API do Discord limita bulkDelete a mensagens com menos de 14 dias.' });

        await interaction.editReply({ embeds: [embed] });
        return;
      }
    } catch (err: any) {
      console.error('[LimparCommand] Erro ao executar limpeza:', err);
      await interaction.editReply({ content: `❌ Falha ao executar a limpeza: ${err.message}` });
    }
  },

  async executePrefix(message: Message, args: string[]) {
    if (!message.guild || !message.member || !message.channel) return;

    if (!message.member.permissions.has(PermissionFlagsBits.ManageMessages)) {
      await message.reply('❌ Não tens permissão de Gestão de Mensagens para usar este comando.');
      return;
    }

    const channel = message.channel;
    if (!('bulkDelete' in channel)) {
      await message.reply('❌ Não é possível apagar mensagens em massa neste canal.');
      return;
    }

    if (args.length === 0) {
      await message.reply(
        '**Uso do comando !limpar:**\n' +
        '• `!limpar quantidade <1-100>` ou `!limpar <1-100>`: Apaga N mensagens.\n' +
        '• `!limpar usuario <@user> [1-100]`: Apaga mensagens de um utilizador.\n' +
        '• `!limpar tudo`: Apaga todas as mensagens recentes do canal (todos sem exceção).'
      );
      return;
    }

    const firstArg = args[0].toLowerCase();

    try {
      // Variante: !limpar tudo
      if (firstArg === 'tudo') {
        const fetched = await channel.messages.fetch({ limit: 100 });
        const deleted = await (channel as TextChannel).bulkDelete(fetched, true);

        logQueue.enqueue({
          category: 'moderation',
          event_type: 'channel_purge',
          guild_id: message.guild.id,
          channel_id: channel.id,
          channel_name: 'name' in channel ? channel.name : 'desconhecido',
          actor_id: message.author.id,
          actor_name: message.author.tag || message.author.username,
          occurred_at: new Date().toISOString(),
          payload: {
            variant: 'tudo',
            deleted_count: deleted.size,
            scope: 'all_members_mods_and_bots',
            action_method: 'prefix_command',
          },
        });

        const replyMsg = await (channel as TextChannel).send(`💥 Purga total efetuada: **${deleted.size}** mensagens removidas.`);
        setTimeout(() => replyMsg.delete().catch(() => null), 4000);
        return;
      }

      // Variante: !limpar usuario @user [limite]
      if (firstArg === 'usuario' || firstArg.startsWith('<@')) {
        const targetArg = firstArg === 'usuario' ? args[1] : args[0];
        const limitArg = firstArg === 'usuario' ? args[2] : args[1];

        if (!targetArg) {
          await message.reply('❌ Indica o utilizador a limpar: `!limpar usuario @membro [quantidade]`');
          return;
        }

        const targetId = targetArg.replace(/[^0-9]/g, '');
        const targetUser = await message.client.users.fetch(targetId).catch(() => null);
        if (!targetUser) {
          await message.reply('❌ Utilizador não encontrado.');
          return;
        }

        const scanLimit = limitArg ? Math.min(Math.max(parseInt(limitArg, 10) || 50, 1), 100) : 50;
        const fetched = await channel.messages.fetch({ limit: scanLimit });
        const userMessages = fetched.filter((m) => m.author.id === targetUser.id);

        const deleted = await (channel as TextChannel).bulkDelete(userMessages, true);

        logQueue.enqueue({
          category: 'moderation',
          event_type: 'channel_purge',
          guild_id: message.guild.id,
          channel_id: channel.id,
          channel_name: 'name' in channel ? channel.name : 'desconhecido',
          user_id: targetUser.id,
          user_name: targetUser.tag || targetUser.username,
          user_avatar_url: targetUser.displayAvatarURL(),
          actor_id: message.author.id,
          actor_name: message.author.tag || message.author.username,
          occurred_at: new Date().toISOString(),
          payload: {
            variant: 'usuario',
            target_user_id: targetUser.id,
            scanned_limit: scanLimit,
            deleted_count: deleted.size,
            action_method: 'prefix_command',
          },
        });

        const replyMsg = await (channel as TextChannel).send(`🧹 Foram apagadas **${deleted.size}** mensagens de **${targetUser.tag}**.`);
        setTimeout(() => replyMsg.delete().catch(() => null), 4000);
        return;
      }

      // Variante: !limpar quantidade N ou !limpar N
      const countStr = firstArg === 'quantidade' ? args[1] : args[0];
      const count = parseInt(countStr, 10);

      if (isNaN(count) || count < 1 || count > 100) {
        await message.reply('❌ Por favor especifica um número válido entre 1 e 100.');
        return;
      }

      // +1 para apagar a própria mensagem de comando se possível
      const fetched = await channel.messages.fetch({ limit: Math.min(count + 1, 100) });
      const deleted = await (channel as TextChannel).bulkDelete(fetched, true);

      logQueue.enqueue({
        category: 'moderation',
        event_type: 'channel_purge',
        guild_id: message.guild.id,
        channel_id: channel.id,
        channel_name: 'name' in channel ? channel.name : 'desconhecido',
        actor_id: message.author.id,
        actor_name: message.author.tag || message.author.username,
        occurred_at: new Date().toISOString(),
        payload: {
          variant: 'quantidade',
          requested_count: count,
          deleted_count: deleted.size,
          action_method: 'prefix_command',
        },
      });

      const replyMsg = await (channel as TextChannel).send(`🧹 Foram apagadas **${deleted.size}** mensagens.`);
      setTimeout(() => replyMsg.delete().catch(() => null), 4000);
    } catch (err: any) {
      console.error('[LimparCommand] Erro no comando prefixo:', err);
      await message.reply(`❌ Erro ao apagar mensagens: ${err.message}`);
    }
  },
};
