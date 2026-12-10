import { Events, GuildBan, AuditLogEvent } from 'discord.js';
import { logQueue } from '../../services/logQueue';
import { findRecentAuditLog } from '../../utils/auditLog';

export default {
  name: Events.GuildBanAdd,
  async execute(ban: GuildBan) {
    const guild = ban.guild;
    const user = ban.user;

    const auditLog = await findRecentAuditLog(guild, AuditLogEvent.MemberBanAdd, user.id, 800);

    logQueue.enqueue({
      category: 'moderation',
      event_type: 'member_ban',
      guild_id: guild.id,
      user_id: user.id,
      user_name: user.tag || user.username,
      user_avatar_url: user.displayAvatarURL(),
      actor_id: auditLog.actorId || null,
      actor_name: auditLog.actorName || 'Desconhecido',
      occurred_at: new Date().toISOString(),
      payload: {
        reason: auditLog.reason || ban.reason || 'Nenhum motivo fornecido',
      },
    });
  },
};
