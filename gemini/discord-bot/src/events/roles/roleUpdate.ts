import { Events, Role, AuditLogEvent } from 'discord.js';
import { logQueue } from '../../services/logQueue';
import { findRecentAuditLog } from '../../utils/auditLog';
import { staffMonitorService } from '../../services/security';

export default {
  name: Events.GuildRoleUpdate,
  async execute(oldRole: Role, newRole: Role) {
    const guild = newRole.guild;

    // Monitorização de elevação de privilégios de staff
    await staffMonitorService.handleRoleUpdate(oldRole, newRole);

    const oldPerms = oldRole.permissions.toArray();
    const newPerms = newRole.permissions.toArray();

    const addedPerms = newPerms.filter((p) => !oldPerms.includes(p));
    const removedPerms = oldPerms.filter((p) => !newPerms.includes(p));
    const permsChanged = addedPerms.length > 0 || removedPerms.length > 0;

    const nameChanged = oldRole.name !== newRole.name;
    const colorChanged = oldRole.hexColor !== newRole.hexColor;

    // Se nada de relevante mudou (ex: posição interna na lista), ignorar
    if (!nameChanged && !colorChanged && !permsChanged) return;

    const auditLog = await findRecentAuditLog(guild, AuditLogEvent.RoleUpdate, newRole.id, 800);

    logQueue.enqueue({
      category: 'roles',
      event_type: 'role_update',
      guild_id: guild.id,
      actor_id: auditLog.actorId || null,
      actor_name: auditLog.actorName || null,
      occurred_at: new Date().toISOString(),
      payload: {
        role_id: newRole.id,
        role_name: newRole.name,
        color: newRole.hexColor,
        name_changed: nameChanged ? { old: oldRole.name, new: newRole.name } : null,
        color_changed: colorChanged ? { old: oldRole.hexColor, new: newRole.hexColor } : null,
        permissions_changed: permsChanged
          ? {
              added: addedPerms,
              removed: removedPerms,
            }
          : null,
      },
    });
  },
};
