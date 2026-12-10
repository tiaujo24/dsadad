import { Message, GuildMember, Role } from 'discord.js';
import { config } from '../../config/env';
import { antiRaidService } from './antiRaid';
import { antiNukeService } from './antiNuke';
import { riskAssessmentService } from './riskAssessment';
import { antiWebhookService } from './antiWebhook';
import { botQuarantineService } from './botQuarantine';
import { antiImpersonationService } from './antiImpersonation';
import { honeypotService } from './honeypot';
import { staffMonitorService } from './staffMonitor';
import { antiSpamService } from './antiSpam';
import { nsfwFilterService } from './nsfwFilter';
import { antiPhishingService } from './antiPhishing';

export {
  antiRaidService,
  antiNukeService,
  riskAssessmentService,
  antiWebhookService,
  botQuarantineService,
  antiImpersonationService,
  honeypotService,
  staffMonitorService,
  antiSpamService,
  nsfwFilterService,
  antiPhishingService,
};

/**
 * Orquestrador central de segurança para mensagens em tempo real.
 * Retorna true se a mensagem foi tratada/bloqueada por um dos módulos de segurança.
 */
export async function processMessageSecurity(message: Message): Promise<boolean> {
  if (!config.security.enabled || !message.guild || message.author.bot) {
    return false;
  }

  // 1. Honeypot check (prioridade máxima: canal armadilha)
  if (await honeypotService.handleMessage(message)) return true;

  // 2. Anti-Phishing check
  if (await antiPhishingService.checkMessage(message)) return true;

  // 3. NSFW Filter check
  if (await nsfwFilterService.checkMessage(message)) return true;

  // 4. Anti-Spam check (flood e convites não autorizados)
  if (await antiSpamService.checkMessage(message)) return true;

  // 5. Anti-Raid cross-user content spam check
  if (await antiRaidService.handleMessage(message)) return true;

  return false;
}

/**
 * Orquestrador central de segurança para novos membros.
 */
export async function processMemberJoinSecurity(member: GuildMember): Promise<void> {
  if (!config.security.enabled) return;

  // 1. Quarentena de Bots
  if (member.user.bot) {
    await botQuarantineService.handleBotJoin(member);
    return;
  }

  // 2. Anti-Raid por entrada em massa
  await antiRaidService.handleMemberJoin(member);

  // 3. Avaliação de Risco
  riskAssessmentService.assessMember(member);

  // 4. Anti-Roubo de Identidade (Impersonation)
  await antiImpersonationService.checkImpersonation(member);
}

/**
 * Orquestrador central de segurança para atualizações de membros (ex: troca de nickname)
 */
export async function processMemberUpdateSecurity(oldMember: GuildMember, newMember: GuildMember): Promise<void> {
  if (!config.security.enabled) return;

  // 1. Staff Monitor (elevação para admin)
  await staffMonitorService.handleMemberRoleUpdate(oldMember, newMember);

  // 2. Anti-Impersonation em caso de mudança de apelido
  if (oldMember.displayName !== newMember.displayName) {
    await antiImpersonationService.checkImpersonation(newMember);
  }
}
