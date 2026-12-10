import { Events, GuildBasedChannel, AuditLogEvent, ChannelType } from 'discord.js';
import { logQueue } from '../../services/logQueue';
import { findRecentAuditLog } from '../../utils/auditLog';

export default {
  name: Events.ChannelUpdate,
  async execute(oldChannel: GuildBasedChannel, newChannel: GuildBasedChannel) {
    const guild = newChannel.guild;

    const nameChanged = oldChannel.name !== newChannel.name;
    const oldTopic = 'topic' in oldChannel ? oldChannel.topic : null;
    const newTopic = 'topic' in newChannel ? newChannel.topic : null;
    const topicChanged = oldTopic !== newTopic;
    const parentChanged = oldChannel.parentId !== newChannel.parentId;

    // Se nada de relevante mudou, ignorar
    if (!nameChanged && !topicChanged && !parentChanged) return;

    const auditLog = await findRecentAuditLog(guild, AuditLogEvent.ChannelUpdate, newChannel.id, 800);

    logQueue.enqueue({
      category: 'channels',
      event_type: 'channel_update',
      guild_id: guild.id,
      channel_id: newChannel.id,
      channel_name: newChannel.name,
      actor_id: auditLog.actorId || null,
      actor_name: auditLog.actorName || null,
      occurred_at: new Date().toISOString(),
      payload: {
        channel_type: ChannelType[newChannel.type] || newChannel.type,
        name_changed: nameChanged ? { old: oldChannel.name, new: newChannel.name } : null,
        topic_changed: topicChanged ? { old: oldTopic, new: newTopic } : null,
        parent_id: newChannel.parentId,
      },
    });
  },
};
