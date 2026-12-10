import { Events, GuildMember, PartialGuildMember, AuditLogEvent } from 'discord.js';
import { logQueue } from '../../services/logQueue';
import { findRecentAuditLog } from '../../utils/auditLog';

export default {
  name: Events.GuildMemberRemove,
  async execute(member: GuildMember | PartialGuildMember) {
    const user = member.user;
    const guild = member.guild;

    // Verifica se a saída foi motivada por um kick recente
    const kickAudit = await findRecentAuditLog(guild, AuditLogEvent.MemberKick, member.id, 800);

    if (kickAudit.actorId) {
      // Registar evento de MODERATION: member_kick
      logQueue.enqueue({
        category: 'moderation',
        event_type: 'member_kick',
        guild_id: guild.id,
        user_id: user.id,
        user_name: user.tag || user.username,
        user_avatar_url: user.displayAvatarURL(),
        actor_id: kickAudit.actorId,
        actor_name: kickAudit.actorName,
        occurred_at: new Date().toISOString(),
        payload: {
          reason: kickAudit.reason || 'Nenhum motivo fornecido',
          roles: 'roles' in member ? member.roles.cache.map((r) => r.name) : [],
        },
      });
      return;
    }

    // Saída voluntária (ou expulsão sem log acessível): member_leave
    logQueue.enqueue({
      category: 'members',
      event_type: 'member_leave',
      guild_id: guild.id,
      user_id: user.id,
      user_name: user.tag || user.username,
      user_avatar_url: user.displayAvatarURL(),
      actor_id: user.id,
      actor_name: user.tag || user.username,
      occurred_at: new Date().toISOString(),
      payload: {
        joined_at: member.joinedAt ? member.joinedAt.toISOString() : null,
        roles: 'roles' in member ? member.roles.cache.map((r) => r.name) : [],
      },
    });
  },
};
