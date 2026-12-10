import { Message } from 'discord.js';
import { logQueue } from '../logQueue';

export class AntiPhishingService {
  // Padrões de domínios conhecidos de burla/phishing (imitações de Discord e Steam)
  private readonly PHISHING_DOMAINS = [
    'discorcl', 'dlscord', 'discort', 'discorde', 'discord-nitro',
    'discord-gift', 'discord-airdrop', 'steamcommunitv', 'steamcomminuty',
    'steamcommunyt', 'steancommunity', 'roblox-gift', 'free-nitro'
  ];

  public async checkMessage(message: Message): Promise<boolean> {
    if (!message.guild || message.author.bot || !message.member) return false;

    const contentLower = message.content.toLowerCase();
    let isPhishing = false;
    let detectedDomain = '';

    // Procura padrões de URLs suspeitas
    for (const pattern of this.PHISHING_DOMAINS) {
      if (contentLower.includes(pattern)) {
        isPhishing = true;
        detectedDomain = pattern;
        break;
      }
    }

    if (isPhishing) {
      console.warn(`[AntiPhishing] 🎣 LINK DE PHISHING DETETADO de ${message.author.tag}! Domínio falso: ${detectedDomain}`);

      // 1. Apaga a mensagem maliciosa imediatamente
      await message.delete().catch(() => null);

      // 2. Aplica timeout de segurança de 24h ou banimento
      if (message.member.moderatable) {
        await message.member.timeout(1000 * 60 * 60 * 24, `Anti-Phishing: Partilha de link malicioso de burla/phishing (${detectedDomain}).`).catch(() => null);
      }

      // 3. Regista o evento nos logs de moderação do Supabase
      logQueue.enqueue({
        category: 'moderation',
        event_type: 'security_anti_phishing',
        guild_id: message.guild.id,
        channel_id: message.channel.id,
        channel_name: 'name' in message.channel ? message.channel.name : 'desconhecido',
        user_id: message.author.id,
        user_name: message.author.tag || message.author.username,
        user_avatar_url: message.author.displayAvatarURL(),
        actor_id: message.client.user?.id || null,
        actor_name: 'Anti-Phishing Shield',
        occurred_at: new Date().toISOString(),
        payload: {
          threat: 'phishing_scam_link',
          matched_domain_pattern: detectedDomain,
          content_sample: message.content.slice(0, 100),
          action_taken: 'message_deleted_and_24h_timeout',
        },
      });

      return true;
    }

    return false;
  }
}

export const antiPhishingService = new AntiPhishingService();
