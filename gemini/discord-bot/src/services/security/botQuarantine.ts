import { GuildMember, PermissionsBitField, AuditLogEvent } from 'discord.js';
import { logQueue } from '../logQueue';
import { config } from '../../config/env';

export class BotQuarantineService {
  /**
   * Executado quando um novo membro (que é bot) entra no servidor
   */
  public async handleBotJoin(member: GuildMember): Promise<boolean> {
    if (!member.user.bot) return false;

    const guild = member.guild;

    // Procura quem adicionou o bot via Audit Log
    const auditLogs = await guild.fetchAuditLogs({
      type: AuditLogEvent.BotAdd,
      limit: 1,
    }).catch(() => null);

    const entry = auditLogs?.entries.first();
    const inviter = entry?.executor;
    const isInvitedByOwner = inviter?.id === guild.ownerId;

    console.warn(`[BotQuarantine] 🤖 Novo bot detetado: ${member.user.tag}. Adicionado por: ${inviter?.tag || 'Desconhecido'}`);

    // Se foi adicionado pelo dono, aprova automaticamente
    if (isInvitedByOwner) {
      console.log(`[BotQuarantine] Bot ${member.user.tag} adicionado pelo Owner. Aprovado.`);
      return false;
    }

    let actionTaken = 'quarantined';
    const quarantineRoleId = config.security.quarantineRoleId;

    if (quarantineRoleId && guild.roles.cache.has(quarantineRoleId)) {
      try {
        await member.roles.set([quarantineRoleId], 'Bot Quarantine: Bot adicionado sem autorização do Owner.');
      } catch (err: any) {
        console.error('[BotQuarantine] Falha ao atribuir cargo de quarentena:', err.message);
      }
    } else {
      // Se não houver cargo de quarentena configurado, remove permissões ou expulsa
      try {
        if (member.kickable) {
          await member.kick('Bot Quarantine: Bots não autorizados pelo Owner são expulsos por segurança.');
          actionTaken = 'kicked';
        }
      } catch (err: any) {
        console.error('[BotQuarantine] Falha ao expulsar bot não autorizado:', err.message);
      }
    }

    // Regista log no Supabase
    logQueue.enqueue({
      category: 'moderation',
      event_type: 'security_bot_quarantine',
      guild_id: guild.id,
      user_id: member.id,
      user_name: member.user.tag,
      user_avatar_url: member.user.displayAvatarURL(),
      actor_id: inviter?.id || guild.client.user.id,
      actor_name: inviter?.tag || 'Unknown Inviter',
      occurred_at: new Date().toISOString(),
      payload: {
        threat: 'unauthorized_bot_entry',
        bot_id: member.id,
        invited_by_id: inviter?.id,
        invited_by_name: inviter?.tag,
        action_taken: actionTaken,
      },
    });

    return true;
  }
}

export const botQuarantineService = new BotQuarantineService();
