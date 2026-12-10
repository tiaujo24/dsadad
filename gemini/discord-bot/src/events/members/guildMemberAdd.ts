import { Events, GuildMember } from 'discord.js';
import { logQueue } from '../../services/logQueue';
import { processMemberJoinSecurity } from '../../services/security';

export default {
  name: Events.GuildMemberAdd,
  async execute(member: GuildMember) {
    // 1. Processa verificações de segurança para novos membros (Anti-Raid, Quarentena de Bots, Risco, Anti-Impersonation)
    await processMemberJoinSecurity(member);

    // 2. Regista evento normal na categoria 'members'
    logQueue.enqueue({
      category: 'members',
      event_type: 'member_join',
      guild_id: member.guild.id,
      user_id: member.id,
      user_name: member.user.tag || member.user.username,
      user_avatar_url: member.user.displayAvatarURL(),
      actor_id: member.id,
      actor_name: member.user.tag || member.user.username,
      occurred_at: new Date().toISOString(),
      payload: {
        account_created_at: member.user.createdAt.toISOString(),
        joined_at: member.joinedAt ? member.joinedAt.toISOString() : new Date().toISOString(),
        is_bot: member.user.bot,
      },
    });
  },
};
