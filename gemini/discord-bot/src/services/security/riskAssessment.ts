import { GuildMember } from 'discord.js';
import { logQueue } from '../logQueue';

export interface RiskReport {
  score: number; // 0 a 100
  level: 'LOW' | 'MEDIUM' | 'HIGH';
  reasons: string[];
  accountAgeDays: number;
}

export class RiskAssessmentService {
  private readonly SUSPICIOUS_KEYWORDS = [
    'nitro', 'free-nitro', 'airdrop', 'steam-gift', 'moderator',
    'discord-staff', 'support-desk', 'crypto-giveaway', 'giftcard'
  ];

  /**
   * Avalia o perfil de um utilizador quando entra no servidor
   */
  public assessMember(member: GuildMember): RiskReport {
    let score = 0;
    const reasons: string[] = [];

    const now = Date.now();
    const createdTimestamp = member.user.createdTimestamp;
    const accountAgeMs = now - createdTimestamp;
    const accountAgeDays = Math.floor(accountAgeMs / (1000 * 60 * 60 * 24));

    // 1. Idade da conta
    if (accountAgeDays < 3) {
      score += 45;
      reasons.push(`Conta extremamente recente (${accountAgeDays} dias de vida)`);
    } else if (accountAgeDays < 14) {
      score += 25;
      reasons.push(`Conta criada recentemente (${accountAgeDays} dias de vida)`);
    } else if (accountAgeDays < 30) {
      score += 15;
      reasons.push(`Conta com menos de 1 mês (${accountAgeDays} dias)`);
    }

    // 2. Avatar padrão (sem imagem personalizada)
    if (!member.user.avatar) {
      score += 20;
      reasons.push('Utilizador utiliza o avatar padrão do Discord (sem avatar personalizado)');
    }

    // 3. Verificação do Nome de Utilizador
    const usernameLower = member.user.username.toLowerCase();
    for (const kw of this.SUSPICIOUS_KEYWORDS) {
      if (usernameLower.includes(kw)) {
        score += 30;
        reasons.push(`Nome de utilizador contém termo suspeito ('${kw}')`);
        break;
      }
    }

    // 4. Caracteres invisíveis ou zero-width
    const hasZeroWidth = /[\u200B-\u200D\uFEFF]/.test(member.user.username);
    if (hasZeroWidth) {
      score += 20;
      reasons.push('Nome contém caracteres ocultos/zero-width');
    }

    let level: 'LOW' | 'MEDIUM' | 'HIGH' = 'LOW';
    if (score >= 60) level = 'HIGH';
    else if (score >= 30) level = 'MEDIUM';

    // Registar nos logs se for Médio ou Alto
    if (level !== 'LOW') {
      logQueue.enqueue({
        category: 'members',
        event_type: 'member_risk_assessed',
        guild_id: member.guild.id,
        user_id: member.id,
        user_name: member.user.tag || member.user.username,
        user_avatar_url: member.user.displayAvatarURL(),
        actor_id: member.client.user?.id || null,
        actor_name: 'Risk Engine',
        occurred_at: new Date().toISOString(),
        payload: {
          risk_score: score,
          risk_level: level,
          account_age_days: accountAgeDays,
          reasons: reasons,
        },
      });
    }

    return {
      score: Math.min(score, 100),
      level,
      reasons,
      accountAgeDays,
    };
  }
}

export const riskAssessmentService = new RiskAssessmentService();
