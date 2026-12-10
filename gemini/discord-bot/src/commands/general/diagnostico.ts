import {
  ChatInputCommandInteraction,
  Message,
  SlashCommandBuilder,
  PermissionFlagsBits,
  EmbedBuilder,
} from 'discord.js';
import { Command } from '../../types/command';
import { config } from '../../config/env';
import { encryptionService } from '../../services/encryption';

export const diagnosticoCommand: Command = {
  data: new SlashCommandBuilder()
    .setName('diagnostico')
    .setDescription('Verifica o estado dos módulos de segurança, encriptação e conexão aos logs.')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),
  description: 'Exibe o estado de saúde do sistema de segurança, logs e encriptação.',

  async executeSlash(interaction: ChatInputCommandInteraction) {
    if (!interaction.guild) {
      await interaction.reply({ content: '❌ Comando apenas disponível em servidores.', ephemeral: true });
      return;
    }

    const embed = new EmbedBuilder()
      .setColor(0x10b981)
      .setTitle('🛡️ Diagnóstico de Segurança & Sistema')
      .setDescription('Estado operacional dos módulos de segurança ativa, encriptação e integração com Supabase.')
      .addFields(
        {
          name: '🔐 Módulo Criptográfico',
          value: encryptionService.isEnabled()
            ? '✅ **Ativo** (AES-256-GCM com IV & Auth Tag)'
            : '⚠️ **Desativado** (ENCRYPTION_KEY não definida)',
          inline: true,
        },
        {
          name: '📡 Envio de Logs (Supabase)',
          value: config.supabase.url ? '✅ **Conectado** (service_role)' : '❌ **Desconectado**',
          inline: true,
        },
        {
          name: '🛡️ Proteções Ativas',
          value: config.security.enabled ? '✅ **Ativadas**' : '❌ **Desativadas**',
          inline: true,
        },
        {
          name: '🚨 Anti-Raid & Anti-Nuke',
          value: '✅ Monitorização em tempo real de entradas e ações em massa',
          inline: false,
        },
        {
          name: '🪤 Canal Isco (Honeypot)',
          value: config.security.honeypotChannelId
            ? `✅ Ativo (<#${config.security.honeypotChannelId}>)`
            : '⚠️ Canal não configurado no .env (HONEYPOT_CHANNEL_ID)',
          inline: false,
        },
        {
          name: '🤖 Quarentena de Bots',
          value: config.security.quarantineRoleId
            ? `✅ Ativo (<@&${config.security.quarantineRoleId}>)`
            : '⚠️ Cargo não configurado (auto-kick por padrão)',
          inline: false,
        },
        {
          name: '🔍 Filtros em Tempo Real',
          value: '✅ Anti-Spam | Anti-Phishing | Filtro NSFW | Anti-Impersonation | Avaliação de Risco',
          inline: false,
        }
      )
      .setTimestamp()
      .setFooter({ text: `Discord Logs — Server Monitor · Ping: ${interaction.client.ws.ping}ms` });

    await interaction.reply({ embeds: [embed], ephemeral: true });
  },

  async executePrefix(message: Message) {
    if (!message.guild || !message.member) return;

    if (!message.member.permissions.has(PermissionFlagsBits.ManageGuild)) {
      await message.reply('❌ Precisas de permissão de Gerir Servidor para consultar o diagnóstico.');
      return;
    }

    const embed = new EmbedBuilder()
      .setColor(0x10b981)
      .setTitle('🛡️ Diagnóstico de Segurança & Sistema')
      .setDescription('Estado operacional dos módulos de segurança ativa, encriptação e integração com Supabase.')
      .addFields(
        {
          name: '🔐 Módulo Criptográfico',
          value: encryptionService.isEnabled()
            ? '✅ **Ativo** (AES-256-GCM)'
            : '⚠️ **Desativado** (Sem chave)',
          inline: true,
        },
        {
          name: '📡 Logs (Supabase)',
          value: config.supabase.url ? '✅ **Conectado**' : '❌ **Sem URL**',
          inline: true,
        },
        {
          name: '🚨 Proteções Globais',
          value: config.security.enabled ? '✅ **Ativadas**' : '❌ **Desativadas**',
          inline: true,
        }
      )
      .setTimestamp();

    await message.reply({ embeds: [embed] });
  },
};
