import { Events, GuildBasedChannel, AuditLogEvent, ChannelType } from 'discord.js';
import { logQueue } from '../../services/logQueue';
import { findRecentAuditLog } from '../../utils/auditLog';
import { antiNukeService } from '../../services/security';

export default {
  name: Events.ChannelDelete,
  async execute(channel: GuildBasedChannel) {
    const guild = channel.guild;
    const auditLog = await findRecentAuditLog(guild, AuditLogEvent.ChannelDelete, channel.id, 800);

    // Deteção de Anti-Nuke (exclusão em massa de canais)
    if (auditLog.actorId) {
      await antiNukeService.handleDestructiveAction(guild, auditLog.actorId, AuditLogEvent.ChannelDelete, channel.name);
    }

    logQueue.enqueue({
      category: 'channels',
      event_type: 'channel_delete',
      guild_id: guild.id,
      channel_id: channel.id,
      channel_name: channel.name,
      actor_id: auditLog.actorId || null,
      actor_name: auditLog.actorName || null,
      occurred_at: new Date().toISOString(),
      payload: {
        channel_type: ChannelType[channel.type] || channel.type,
        parent_id: channel.parentId,
      },
    });
  },
};
