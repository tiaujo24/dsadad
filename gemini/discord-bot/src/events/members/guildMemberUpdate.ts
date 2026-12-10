import { Events, GuildMember, AuditLogEvent } from 'discord.js';
import { logQueue } from '../../services/logQueue';
import { findRecentAuditLog } from '../../utils/auditLog';
import { processMemberUpdateSecurity } from '../../services/security';

export default {
  name: Events.GuildMemberUpdate,
  async execute(oldMember: GuildMember, newMember: GuildMember) {
    const guild = newMember.guild;
    const user = newMember.user;

    // 0. Processa segurança e monitorização de privilégios de Staff / Impersonation
    await processMemberUpdateSecurity(oldMember, newMember);

    // 1. Alteração de Nickname ou Avatar no servidor (Categoria: 'members')
    const nickChanged = oldMember.nickname !== newMember.nickname;
    const avatarChanged = oldMember.avatar !== newMember.avatar;

    if (nickChanged || avatarChanged) {
      logQueue.enqueue({
        category: 'members',
        event_type: 'member_update',
        guild_id: guild.id,
        user_id: user.id,
        user_name: user.tag || user.username,
        user_avatar_url: newMember.displayAvatarURL(),
        actor_id: user.id,
        actor_name: user.tag || user.username,
        occurred_at: new Date().toISOString(),
        payload: {
          nickname_changed: nickChanged,
          old_nickname: oldMember.nickname,
          new_nickname: newMember.nickname,
          avatar_changed: avatarChanged,
          old_avatar: oldMember.avatarURL(),
          new_avatar: newMember.avatarURL(),
        },
      });
    }

    // 2. Alteração de Cargos / Roles (Categoria: 'roles')
    const addedRoles = newMember.roles.cache.filter((r) => !oldMember.roles.cache.has(r.id));
    const removedRoles = oldMember.roles.cache.filter((r) => !newMember.roles.cache.has(r.id));

    if (addedRoles.size > 0 || removedRoles.size > 0) {
      const roleAudit = await findRecentAuditLog(guild, AuditLogEvent.MemberRoleUpdate, newMember.id, 600);

      for (const [roleId, role] of addedRoles) {
        logQueue.enqueue({
          category: 'roles',
          event_type: 'role_assign',
          guild_id: guild.id,
          user_id: user.id,
          user_name: user.tag || user.username,
          user_avatar_url: newMember.displayAvatarURL(),
          actor_id: roleAudit.actorId || null,
          actor_name: roleAudit.actorName || null,
          occurred_at: new Date().toISOString(),
          payload: {
            role_id: role.id,
            role_name: role.name,
            color: role.hexColor,
          },
        });
      }

      for (const [roleId, role] of removedRoles) {
        logQueue.enqueue({
          category: 'roles',
          event_type: 'role_remove',
          guild_id: guild.id,
          user_id: user.id,
          user_name: user.tag || user.username,
          user_avatar_url: newMember.displayAvatarURL(),
          actor_id: roleAudit.actorId || null,
          actor_name: roleAudit.actorName || null,
          occurred_at: new Date().toISOString(),
          payload: {
            role_id: role.id,
            role_name: role.name,
            color: role.hexColor,
          },
        });
      }
    }

    // 3. Timeout / Untimeout (Categoria: 'moderation')
    const oldTimeout = oldMember.communicationDisabledUntilTimestamp;
    const newTimeout = newMember.communicationDisabledUntilTimestamp;

    if (oldTimeout !== newTimeout) {
      const now = Date.now();
      const isNowTimedOut = newTimeout !== null && newTimeout > now;
      const wasTimedOut = oldTimeout !== null && oldTimeout > now;

      if (isNowTimedOut && !wasTimedOut) {
        // Novo timeout aplicado
        const timeoutAudit = await findRecentAuditLog(guild, AuditLogEvent.MemberUpdate, newMember.id, 600);
        const durationMs = (newTimeout as number) - now;

        logQueue.enqueue({
          category: 'moderation',
          event_type: 'member_timeout',
          guild_id: guild.id,
          user_id: user.id,
          user_name: user.tag || user.username,
          user_avatar_url: newMember.displayAvatarURL(),
          actor_id: timeoutAudit.actorId || null,
          actor_name: timeoutAudit.actorName || null,
          occurred_at: new Date().toISOString(),
          payload: {
            duration_ms: durationMs,
            timeout_until: new Date(newTimeout as number).toISOString(),
            reason: timeoutAudit.reason || 'Nenhum motivo fornecido',
          },
        });
      } else if (!isNowTimedOut && wasTimedOut) {
        // Timeout removido
        const timeoutAudit = await findRecentAuditLog(guild, AuditLogEvent.MemberUpdate, newMember.id, 600);

        logQueue.enqueue({
          category: 'moderation',
          event_type: 'member_untimeout',
          guild_id: guild.id,
          user_id: user.id,
          user_name: user.tag || user.username,
          user_avatar_url: newMember.displayAvatarURL(),
          actor_id: timeoutAudit.actorId || null,
          actor_name: timeoutAudit.actorName || null,
          occurred_at: new Date().toISOString(),
          payload: {
            reason: timeoutAudit.reason || 'Timeout removido',
          },
        });
      }
    }
  },
};
