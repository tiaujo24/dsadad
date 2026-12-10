import { Events, Role, AuditLogEvent } from 'discord.js';
import { logQueue } from '../../services/logQueue';
import { findRecentAuditLog } from '../../utils/auditLog';
import { antiNukeService } from '../../services/security';

export default {
  name: Events.GuildRoleDelete,
  async execute(role: Role) {
    const guild = role.guild;
    const auditLog = await findRecentAuditLog(guild, AuditLogEvent.RoleDelete, role.id, 800);

    // Deteção de Anti-Nuke (exclusão em massa de cargos)
    if (auditLog.actorId) {
      await antiNukeService.handleDestructiveAction(guild, auditLog.actorId, AuditLogEvent.RoleDelete, role.name);
    }

    logQueue.enqueue({
      category: 'roles',
      event_type: 'role_delete',
      guild_id: guild.id,
      actor_id: auditLog.actorId || null,
      actor_name: auditLog.actorName || null,
      occurred_at: new Date().toISOString(),
      payload: {
        role_id: role.id,
        role_name: role.name,
        color: role.hexColor,
      },
    });
  },
};
