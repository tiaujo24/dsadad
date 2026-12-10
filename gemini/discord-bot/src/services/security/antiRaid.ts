import { GuildMember, Message, EmbedBuilder } from 'discord.js';
import { logQueue } from '../logQueue';

interface JoinRecord {
  memberId: string;
  joinedAt: number;
}

interface MessageRecord {
  authorId: string;
  channelId: string;
  content: string;
  timestamp: number;
}

export class AntiRaidService {
  // Configuração: mais de 8 entradas em 15 segundos = Raid
  private readonly JOIN_THRESHOLD = 8;
  private readonly JOIN_WINDOW_MS = 15000;
  private joinHistory: Map<string, JoinRecord[]> = new Map();

  // Detetar várias contas a publicar a mesma mensagem em curto espaço de tempo
  private readonly MESSAGE_WINDOW_MS = 10000;
  private messageHistory: Map<string, MessageRecord[]> = new Map();

  /**
   * Monitoriza entradas de novos membros no servidor
   */
  public async handleMemberJoin(member: GuildMember): Promise<boolean> {
    const guildId = member.guild.id;
    const now = Date.now();

    const currentJoins = this.joinHistory.get(guildId) || [];
    const recentJoins = currentJoins.filter((j) => now - j.joinedAt <= this.JOIN_WINDOW_MS);
    recentJoins.push({ memberId: member.id, joinedAt: now });
    this.joinHistory.set(guildId, recentJoins);

    if (recentJoins.length >= this.JOIN_THRESHOLD) {
      console.warn(`[AntiRaid] 🚨 RAID DETETADO no servidor ${member.guild.name}! ${recentJoins.length} entradas em ${this.JOIN_WINDOW_MS / 1000}s.`);

      // Log para Supabase
      logQueue.enqueue({
        category: 'moderation',
        event_type: 'security_anti_raid',
        guild_id: member.guild.id,
        user_id: member.id,
        user_name: member.user.tag || member.user.username,
        user_avatar_url: member.user.displayAvatarURL(),
        actor_id: member.client.user?.id || null,
        actor_name: 'Anti-Raid System',
        occurred_at: new Date().toISOString(),
        payload: {
          threat: 'mass_join_raid',
          joins_in_window: recentJoins.length,
          window_seconds: this.JOIN_WINDOW_MS / 1000,
          action_taken: 'timeout_and_alert',
        },
      });

      // Aplica timeout automático aos invasores recentes (se possível)
      try {
        if (member.moderatable) {
          await member.timeout(1000 * 60 * 60, 'Anti-Raid: Entrada em massa suspeita detectada.');
        }
      } catch (err: any) {
        console.error(`[AntiRaid] Falha ao aplicar timeout ao membro ${member.id}:`, err.message);
      }

      return true; // Raid detetado
    }

    return false;
  }

  /**
   * Monitoriza se múltiplas contas diferentes estão a enviar a mesma mensagem (Copy-paste spam raid)
   */
  public async handleMessage(message: Message): Promise<boolean> {
    if (!message.guild || message.author.bot || message.content.length < 10) return false;

    const guildId = message.guild.id;
    const now = Date.now();
    const cleanContent = message.content.trim().toLowerCase();

    const currentMsgs = this.messageHistory.get(guildId) || [];
    const recentMsgs = currentMsgs.filter((m) => now - m.timestamp <= this.MESSAGE_WINDOW_MS);
    recentMsgs.push({
      authorId: message.author.id,
      channelId: message.channel.id,
      content: cleanContent,
      timestamp: now,
    });
    this.messageHistory.set(guildId, recentMsgs);

    // Contas diferentes que enviaram a mesma mensagem
    const identicalFromDiffUsers = recentMsgs.filter(
      (m) => m.content === cleanContent && m.authorId !== message.author.id
    );

    if (identicalFromDiffUsers.length >= 3) {
      console.warn(`[AntiRaid] 🚨 SPAM RAID DETETADO: Conteúdo idêntico enviado por ${identicalFromDiffUsers.length + 1} utilizadores distintos.`);

      // Apagar mensagem suspeita
      await message.delete().catch(() => null);

      // Timeout no utilizador
      if (message.member?.moderatable) {
        await message.member.timeout(1000 * 60 * 30, 'Anti-Raid: Difusão coordenada de conteúdo idêntico.').catch(() => null);
      }

      logQueue.enqueue({
        category: 'moderation',
        event_type: 'security_anti_raid',
        guild_id: message.guild.id,
        channel_id: message.channel.id,
        channel_name: 'name' in message.channel ? message.channel.name : 'desconhecido',
        user_id: message.author.id,
        user_name: message.author.tag || message.author.username,
        user_avatar_url: message.author.displayAvatarURL(),
        actor_id: message.client.user?.id || null,
        actor_name: 'Anti-Raid System',
        occurred_at: new Date().toISOString(),
        payload: {
          threat: 'coordinated_cross_user_spam',
          content_sample: cleanContent.slice(0, 100),
          involved_accounts: identicalFromDiffUsers.length + 1,
          action_taken: 'message_deleted_and_timeout',
        },
      });

      return true;
    }

    return false;
  }
}

export const antiRaidService = new AntiRaidService();
