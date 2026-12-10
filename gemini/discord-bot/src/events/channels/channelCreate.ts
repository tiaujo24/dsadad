import { Events, GuildBasedChannel, AuditLogEvent, ChannelType } from 'discord.js';
import { logQueue } from '../../services/logQueue';
import { findRecentAuditLog } from '../../utils/auditLog';

export default {
  name: Events.ChannelCreate,
  async execute(channel: GuildBasedChannel) {
    const guild = channel.guild;
    const auditLog = await findRecentAuditLog(guild, AuditLogEvent.ChannelCreate, channel.id, 800);

    const topic = 'topic' in channel ? channel.topic : null;
    const parentId = channel.parentId;
    const permissionsOverwrites =
      'permissionOverwrites' in channel && channel.permissionOverwrites
        ? channel.permissionOverwrites.cache.map((po: any) => ({
            id: po.id,
            type: po.type,
            allow: po.allow.toArray(),
            deny: po.deny.toArray(),
          }))
        : [];

    logQueue.enqueue({
      category: 'channels',
      event_type: 'channel_create',
      guild_id: guild.id,
      channel_id: channel.id,
      channel_name: channel.name,
      actor_id: auditLog.actorId || null,
      actor_name: auditLog.actorName || null,
      occurred_at: new Date().toISOString(),
      payload: {
        channel_type: ChannelType[channel.type] || channel.type,
        topic,
        parent_id: parentId,
        permissions_overwrites: permissionsOverwrites,
      },
    });
  },
};
