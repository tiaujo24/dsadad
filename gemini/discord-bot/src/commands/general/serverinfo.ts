import {
  ChatInputCommandInteraction,
  Message,
  SlashCommandBuilder,
  EmbedBuilder,
  ChannelType,
} from 'discord.js';
import { Command } from '../../types/command';

export const serverinfoCommand: Command = {
  data: new SlashCommandBuilder()
    .setName('serverinfo')
    .setDescription('Exibe estatísticas e informações gerais do servidor.'),
  description: 'Mostra dados sobre o servidor atual.',

  async executeSlash(interaction: ChatInputCommandInteraction) {
    const guild = interaction.guild;
    if (!guild) {
      await interaction.reply({ content: 'Este comando só pode ser usado num servidor.', ephemeral: true });
      return;
    }

    const owner = await guild.fetchOwner().catch(() => null);
    const textChannels = guild.channels.cache.filter((c) => c.type === ChannelType.GuildText).size;
    const voiceChannels = guild.channels.cache.filter((c) => c.type === ChannelType.GuildVoice).size;

    const embed = new EmbedBuilder()
      .setColor(0x6366f1)
      .setTitle(`Informações do Servidor: ${guild.name}`)
      .setThumbnail(guild.iconURL({ size: 256 }))
      .addFields(
        { name: '🆔 ID do Servidor', value: guild.id, inline: true },
        { name: '👑 Dono', value: owner ? `${owner.user.tag} (\`${owner.id}\`)` : 'Desconhecido', inline: true },
        {
          name: '📅 Criado em',
          value: `<t:${Math.floor(guild.createdTimestamp / 1000)}:F>`,
          inline: false,
        },
        { name: '👥 Membros Totais', value: `${guild.memberCount}`, inline: true },
        { name: '🎭 Total de Cargos', value: `${guild.roles.cache.size}`, inline: true },
        { name: '💬 Canais de Texto', value: `${textChannels}`, inline: true },
        { name: '🔊 Canais de Voz', value: `${voiceChannels}`, inline: true },
        { name: '🚀 Nível de Boost', value: `Nível ${guild.premiumTier} (${guild.premiumSubscriptionCount || 0} boosts)`, inline: true }
      );

    if (guild.bannerURL()) {
      embed.setImage(guild.bannerURL({ size: 1024 })!);
    }

    await interaction.reply({ embeds: [embed] });
  },

  async executePrefix(message: Message) {
    const guild = message.guild;
    if (!guild) return;

    const owner = await guild.fetchOwner().catch(() => null);
    const textChannels = guild.channels.cache.filter((c) => c.type === ChannelType.GuildText).size;
    const voiceChannels = guild.channels.cache.filter((c) => c.type === ChannelType.GuildVoice).size;

    const embed = new EmbedBuilder()
      .setColor(0x6366f1)
      .setTitle(`Informações do Servidor: ${guild.name}`)
      .setThumbnail(guild.iconURL({ size: 256 }))
      .addFields(
        { name: '🆔 ID do Servidor', value: guild.id, inline: true },
        { name: '👑 Dono', value: owner ? `${owner.user.tag} (\`${owner.id}\`)` : 'Desconhecido', inline: true },
        {
          name: '📅 Criado em',
          value: `<t:${Math.floor(guild.createdTimestamp / 1000)}:F>`,
          inline: false,
        },
        { name: '👥 Membros Totais', value: `${guild.memberCount}`, inline: true },
        { name: '🎭 Total de Cargos', value: `${guild.roles.cache.size}`, inline: true },
        { name: '💬 Canais de Texto', value: `${textChannels}`, inline: true },
        { name: '🔊 Canais de Voz', value: `${voiceChannels}`, inline: true },
        { name: '🚀 Nível de Boost', value: `Nível ${guild.premiumTier} (${guild.premiumSubscriptionCount || 0} boosts)`, inline: true }
      );

    if (guild.bannerURL()) {
      embed.setImage(guild.bannerURL({ size: 1024 })!);
    }

    await message.reply({ embeds: [embed] });
  },
};
