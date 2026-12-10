import { Message } from 'discord.js';
import { logQueue } from '../logQueue';

interface UserMessageLog {
  timestamp: number;
  content: string;
}

export class AntiSpamService {
  private userMessageMap: Map<string, UserMessageLog[]> = new Map();
  private readonly MAX_MESSAGES = 5;
  private readonly WINDOW_MS = 4000;

  // Regex para convites não autorizados de servidores Discord
  private readonly INVITE_REGEX = /(discord\.(gg|io|me|li)\/|discord(app)?\.com\/invite\/)[a-zA-Z0-9]+/i;

  public async checkMessage(message: Message): Promise<boolean> {
    if (!message.guild || message.author.bot || !message.member) return false;

    // 1. Deteção de Convites Não Autorizados
    if (this.INVITE_REGEX.test(message.content)) {
      await message.delete().catch(() => null);

      if (message.member.moderatable) {
        await message.member.timeout(1000 * 60 * 15, 'Anti-Spam: Divulgação não autorizada de convites de outros servidores.').catch(() => null);
      }

      logQueue.enqueue({
        category: 'moderation',
        event_type: 'security_anti_spam',
        guild_id: message.guild.id,
        channel_id: message.channel.id,
        channel_name: 'name' in message.channel ? message.channel.name : 'desconhecido',
        user_id: message.author.id,
        user_name: message.author.tag || message.author.username,
        user_avatar_url: message.author.displayAvatarURL(),
        actor_id: message.client.user?.id || null,
        actor_name: 'Anti-Spam System',
        occurred_at: new Date().toISOString(),
        payload: {
          threat: 'discord_invite_spam',
          content_sample: message.content.slice(0, 100),
          action_taken: 'message_deleted_and_timeout',
        },
      });

      return true;
    }

    // 2. Deteção de Flood por taxa de envio
    const userId = message.author.id;
    const now = Date.now();
    const history = this.userMessageMap.get(userId) || [];
    const recent = history.filter((m) => now - m.timestamp <= this.WINDOW_MS);

    recent.push({ timestamp: now, content: message.content.trim().toLowerCase() });
    this.userMessageMap.set(userId, recent);

    // Deteção de flood por quantidade
    if (recent.length >= this.MAX_MESSAGES) {
      await message.delete().catch(() => null);

      if (message.member.moderatable) {
        await message.member.timeout(1000 * 60 * 10, 'Anti-Spam: Flood de mensagens em ritmo acelerado.').catch(() => null);
      }

      logQueue.enqueue({
        category: 'moderation',
        event_type: 'security_anti_spam',
        guild_id: message.guild.id,
        channel_id: message.channel.id,
        channel_name: 'name' in message.channel ? message.channel.name : 'desconhecido',
        user_id: message.author.id,
        user_name: message.author.tag || message.author.username,
        user_avatar_url: message.author.displayAvatarURL(),
        actor_id: message.client.user?.id || null,
        actor_name: 'Anti-Spam System',
        occurred_at: new Date().toISOString(),
        payload: {
          threat: 'message_flood',
          message_count: recent.length,
          window_seconds: this.WINDOW_MS / 1000,
          action_taken: 'message_deleted_and_timeout',
        },
      });

      return true;
    }

    // Deteção de repetição rápida da mesma mensagem (3 vezes consecutivas)
    const duplicateCount = recent.filter((m) => m.content === message.content.trim().toLowerCase()).length;
    if (duplicateCount >= 3) {
      await message.delete().catch(() => null);

      if (message.member.moderatable) {
        await message.member.timeout(1000 * 60 * 5, 'Anti-Spam: Envio repetitivo do mesmo texto.').catch(() => null);
      }

      logQueue.enqueue({
        category: 'moderation',
        event_type: 'security_anti_spam',
        guild_id: message.guild.id,
        channel_id: message.channel.id,
        channel_name: 'name' in message.channel ? message.channel.name : 'desconhecido',
        user_id: message.author.id,
        user_name: message.author.tag || message.author.username,
        user_avatar_url: message.author.displayAvatarURL(),
        actor_id: message.client.user?.id || null,
        actor_name: 'Anti-Spam System',
        occurred_at: new Date().toISOString(),
        payload: {
          threat: 'duplicate_message_spam',
          duplicate_count: duplicateCount,
          action_taken: 'message_deleted_and_timeout',
        },
      });

      return true;
    }

    return false;
  }
}

export const antiSpamService = new AntiSpamService();
