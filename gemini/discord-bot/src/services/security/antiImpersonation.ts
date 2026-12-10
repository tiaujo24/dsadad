import { GuildMember, PermissionsBitField } from 'discord.js';
import { logQueue } from '../logQueue';
import { config } from '../../config/env';

export class AntiImpersonationService {
  /**
   * Compara o nome de um membro com a equipa de Staff
   */
  public async checkImpersonation(member: GuildMember): Promise<boolean> {
    if (member.user.bot) return false;

    const guild = member.guild;
    const memberName = (member.nickname || member.user.displayName || member.user.username).toLowerCase().replace(/[^a-z0-9]/g, '');

    // Procura membros com privilégios de Staff / Administrador
    const staffMembers = guild.members.cache.filter((m) =>
      !m.user.bot &&
      m.id !== member.id &&
      (m.id === guild.ownerId ||
        m.permissions.has(PermissionsBitField.Flags.Administrator) ||
        m.roles.cache.some((r) => config.security.staffRoleIds.includes(r.id)))
    );

    for (const [, staff] of staffMembers) {
      const staffUsername = staff.user.username.toLowerCase().replace(/[^a-z0-9]/g, '');
      const staffDisplay = (staff.nickname || staff.user.displayName).toLowerCase().replace(/[^a-z0-9]/g, '');

      const isExactMatch = memberName === staffUsername || memberName === staffDisplay;
      const isHighlySimilar = memberName.length > 3 && (memberName.includes(staffUsername) || staffUsername.includes(memberName));

      if (isExactMatch || isHighlySimilar) {
        console.warn(`[AntiImpersonation] 🚨 Detetada tentativa de personificação: ${member.user.tag} imitando staff ${staff.user.tag}!`);

        let actionTaken = 'nick_reset';
        try {
          if (member.manageable) {
            await member.setNickname('Utilizador Moderado', 'Anti-Impersonation: Cópia indevida de identidade de Staff.');
          }

          if (member.moderatable) {
            await member.timeout(1000 * 60 * 60 * 2, 'Anti-Impersonation: Imitação de identidade de membro da equipa de moderação.').catch(() => null);
            actionTaken += '_and_timeout';
          }
        } catch (err: any) {
          console.error('[AntiImpersonation] Falha ao moderar nome do utilizador:', err.message);
        }

        // Registo no Supabase
        logQueue.enqueue({
          category: 'moderation',
          event_type: 'security_impersonation',
          guild_id: guild.id,
          user_id: member.id,
          user_name: member.user.tag || member.user.username,
          user_avatar_url: member.user.displayAvatarURL(),
          actor_id: guild.client.user.id,
          actor_name: 'Anti-Impersonation Engine',
          occurred_at: new Date().toISOString(),
          payload: {
            threat: 'staff_impersonation',
            targeted_staff_id: staff.id,
            targeted_staff_name: staff.user.tag,
            impersonated_name: member.user.displayName,
            action_taken: actionTaken,
          },
        });

        return true;
      }
    }

    return false;
  }
}

export const antiImpersonationService = new AntiImpersonationService();
