import { Guild, GuildAuditLogsEntry, AuditLogEvent, PermissionsBitField } from 'discord.js';
import { logQueue } from '../logQueue';

interface ActionLog {
  actionType: AuditLogEvent;
  timestamp: number;
}

export class AntiNukeService {
  // Limites por autor: mais de 3 ações destrutivas em 20 segundos dispara o Anti-Nuke
  private readonly ACTION_LIMIT = 3;
  private readonly WINDOW_MS = 20000;
  private userActions: Map<string, ActionLog[]> = new Map();

  /**
   * Monitoriza ações potencialmente destrutivas detetadas no servidor
   */
  public async handleDestructiveAction(
    guild: Guild,
    actorId: string,
    actionType: AuditLogEvent,
    targetName: string
  ): Promise<boolean> {
    // Ignora o dono do servidor e o próprio bot
    if (actorId === guild.ownerId || actorId === guild.client.user.id) {
      return false;
    }

    const now = Date.now();
    const actions = this.userActions.get(actorId) || [];
    const recent = actions.filter((a) => now - a.timestamp <= this.WINDOW_MS);
    recent.push({ actionType, timestamp: now });
    this.userActions.set(actorId, recent);

    if (recent.length >= this.ACTION_LIMIT) {
      console.warn(`[AntiNuke] 🚨 TENTATIVA DE NUKE DETETADA por ${actorId} em ${guild.name}! Ação: ${actionType}`);

      const member = await guild.members.fetch(actorId).catch(() => null);
      let actionTaken = 'logged_only';

      if (member) {
        try {
          // Remove todos os cargos com permissões perigosas (Admin, ManageGuild, ManageChannels, ManageRoles)
          const dangerousRoles = member.roles.cache.filter((r) =>
            r.permissions.has(PermissionsBitField.Flags.Administrator) ||
            r.permissions.has(PermissionsBitField.Flags.ManageGuild) ||
            r.permissions.has(PermissionsBitField.Flags.ManageChannels) ||
            r.permissions.has(PermissionsBitField.Flags.ManageRoles) ||
            r.permissions.has(PermissionsBitField.Flags.BanMembers)
          );

          if (dangerousRoles.size > 0 && member.manageable) {
            await member.roles.remove(dangerousRoles, 'Anti-Nuke: Tentativa de destruição em massa detectada.');
            actionTaken = 'roles_revoked';
          }

          // Se moderável, aplica timeout imediato de segurança
          if (member.moderatable) {
            await member.timeout(1000 * 60 * 60 * 24, 'Anti-Nuke: Ação destrutiva repetida.').catch(() => null);
            actionTaken += '_and_timeout';
          }
        } catch (err: any) {
          console.error(`[AntiNuke] Falha ao conter atacante ${actorId}:`, err.message);
        }
      }

      // Regista nos logs de moderação do Supabase
      logQueue.enqueue({
        category: 'moderation',
        event_type: 'security_anti_nuke',
        guild_id: guild.id,
        user_id: actorId,
        user_name: member?.user.tag || `Actor ${actorId}`,
        user_avatar_url: member?.user.displayAvatarURL() || null,
        actor_id: guild.client.user.id,
        actor_name: 'Anti-Nuke Guardian',
        occurred_at: new Date().toISOString(),
        payload: {
          threat: 'destructive_mass_action',
          trigger_action: actionType.toString(),
          target_sample: targetName,
          actions_count: recent.length,
          time_window_seconds: this.WINDOW_MS / 1000,
          action_taken: actionTaken,
        },
      });

      return true;
    }

    return false;
  }
}

export const antiNukeService = new AntiNukeService();
