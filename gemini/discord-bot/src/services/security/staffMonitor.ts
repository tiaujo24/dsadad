import { GuildMember, Role, PermissionsBitField, AuditLogEvent } from 'discord.js';
import { logQueue } from '../logQueue';

export class StaffMonitorService {
  /**
   * Monitoriza adição ou remoção de cargos administrativos em membros
   */
  public async handleMemberRoleUpdate(oldMember: GuildMember, newMember: GuildMember): Promise<void> {
    const oldAdmin = oldMember.permissions.has(PermissionsBitField.Flags.Administrator);
    const newAdmin = newMember.permissions.has(PermissionsBitField.Flags.Administrator);

    // Se ganhou permissões de Administrador
    if (!oldAdmin && newAdmin) {
      console.warn(`[StaffMonitor] ⚠️ ALERTA DE ELEVAÇÃO DE PRIVILÉGIOS: ${newMember.user.tag} obteve privilégios de Administrador!`);

      // Procura quem concedeu no Audit Log
      const audit = await newMember.guild.fetchAuditLogs({
        type: AuditLogEvent.MemberRoleUpdate,
        limit: 1,
      }).catch(() => null);

      const entry = audit?.entries.first();

      logQueue.enqueue({
        category: 'roles',
        event_type: 'security_staff_escalation',
        guild_id: newMember.guild.id,
        user_id: newMember.id,
        user_name: newMember.user.tag || newMember.user.username,
        user_avatar_url: newMember.user.displayAvatarURL(),
        actor_id: entry?.executor?.id || null,
        actor_name: entry?.executor?.tag || 'Desconhecido',
        occurred_at: new Date().toISOString(),
        payload: {
          event: 'administrator_privilege_granted',
          member_id: newMember.id,
          member_name: newMember.user.tag,
          executor_id: entry?.executor?.id,
          executor_name: entry?.executor?.tag,
        },
      });
    }
  }

  /**
   * Monitoriza alterações de permissões num cargo existente
   */
  public async handleRoleUpdate(oldRole: Role, newRole: Role): Promise<void> {
    const oldAdmin = oldRole.permissions.has(PermissionsBitField.Flags.Administrator);
    const newAdmin = newRole.permissions.has(PermissionsBitField.Flags.Administrator);

    if (!oldAdmin && newAdmin) {
      console.warn(`[StaffMonitor] ⚠️ Cargo '${newRole.name}' (${newRole.id}) recebeu permissão de ADMINISTRADOR!`);

      const audit = await newRole.guild.fetchAuditLogs({
        type: AuditLogEvent.RoleUpdate,
        limit: 1,
      }).catch(() => null);

      const entry = audit?.entries.first();

      logQueue.enqueue({
        category: 'roles',
        event_type: 'security_staff_escalation',
        guild_id: newRole.guild.id,
        actor_id: entry?.executor?.id || null,
        actor_name: entry?.executor?.tag || 'Desconhecido',
        occurred_at: new Date().toISOString(),
        payload: {
          event: 'role_escalated_to_admin',
          role_id: newRole.id,
          role_name: newRole.name,
          executor_id: entry?.executor?.id,
          executor_name: entry?.executor?.tag,
        },
      });
    }
  }
}

export const staffMonitorService = new StaffMonitorService();
