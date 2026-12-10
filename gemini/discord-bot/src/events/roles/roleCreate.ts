import { Events, Role, AuditLogEvent } from 'discord.js';
import { logQueue } from '../../services/logQueue';
import { findRecentAuditLog } from '../../utils/auditLog';

export default {
  name: Events.GuildRoleCreate,
  async execute(role: Role) {
    const guild = role.guild;
    const auditLog = await findRecentAuditLog(guild, AuditLogEvent.RoleCreate, role.id, 800);

    logQueue.enqueue({
      category: 'roles',
      event_type: 'role_create',
      guild_id: guild.id,
      actor_id: auditLog.actorId || null,
      actor_name: auditLog.actorName || null,
      occurred_at: new Date().toISOString(),
      payload: {
        role_id: role.id,
        role_name: role.name,
        color: role.hexColor,
        permissions: role.permissions.toArray(),
        hoist: role.hoist,
        mentionable: role.mentionable,
      },
    });
  },
};
