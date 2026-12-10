import { Message, TextChannel } from 'discord.js';
import { logQueue } from '../logQueue';

export class NsfwFilterService {
  // Padrões de domínios ou termos explícitos
  private readonly EXPLICIT_DOMAINS = [
    'pornhub.com', 'xvideos.com', 'xnxx.com', 'hentaihaven', 'rule34',
    'redtube.com', 'onlyfans.com', 'chaturbate.com', 'eporner.com'
  ];

  private readonly EXPLICIT_KEYWORDS = [
    'cp link', 'child porn', 'hentai link', 'nude leak', 'onlyfans leak'
  ];

  public async checkMessage(message: Message): Promise<boolean> {
    if (!message.guild || message.author.bot || !message.member) return false;

    // Se o canal for marcado como NSFW legítimo no Discord, o filtro não interfere
    if ('nsfw' in message.channel && (message.channel as TextChannel).nsfw) {
      return false;
    }

    const contentLower = message.content.toLowerCase();
    let isExplicit = false;
    let matchedReason = '';

    // Verifica domínios proibidos
    for (const domain of this.EXPLICIT_DOMAINS) {
      if (contentLower.includes(domain)) {
        isExplicit = true;
        matchedReason = `Link para domínio adulto não permitido em canal regular (${domain})`;
        break;
      }
    }

    // Verifica termos críticos
    if (!isExplicit) {
      for (const kw of this.EXPLICIT_KEYWORDS) {
        if (contentLower.includes(kw)) {
          isExplicit = true;
          matchedReason = `Termo ou frase explícita proibida ('${kw}')`;
          break;
        }
      }
    }

    if (isExplicit) {
      console.warn(`[NsfwFilter] 🔞 Conteúdo NSFW detetado de ${message.author.tag} no canal #${'name' in message.channel ? message.channel.name : 'desconhecido'}`);

      await message.delete().catch(() => null);

      if (message.member.moderatable) {
        await message.member.timeout(1000 * 60 * 30, `Filtro NSFW: ${matchedReason}`).catch(() => null);
      }

      logQueue.enqueue({
        category: 'moderation',
        event_type: 'security_nsfw_filter',
        guild_id: message.guild.id,
        channel_id: message.channel.id,
        channel_name: 'name' in message.channel ? message.channel.name : 'desconhecido',
        user_id: message.author.id,
        user_name: message.author.tag || message.author.username,
        user_avatar_url: message.author.displayAvatarURL(),
        actor_id: message.client.user?.id || null,
        actor_name: 'NSFW Guardian',
        occurred_at: new Date().toISOString(),
        payload: {
          threat: 'nsfw_content_in_sfw_channel',
          matched_reason: matchedReason,
          action_taken: 'message_deleted_and_timeout',
        },
      });

      return true;
    }

    return false;
  }
}

export const nsfwFilterService = new NsfwFilterService();
