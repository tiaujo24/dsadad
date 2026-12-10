import { Events, Message, AuditLogEvent } from 'discord.js';
import { logQueue } from '../../services/logQueue';
import { findRecentAuditLog } from '../../utils/auditLog';

export default {
  name: Events.MessageDelete,
  async execute(message: Message) {
    if (!message.guild) return;

    let actorId: string | null = message.author?.id ?? null;
    let actorName: string | null = message.author ? message.author.tag || message.author.username : null;

    // Se a mensagem tinha autor, tenta ver se foi apagada por um moderador via Audit Log
    if (message.author) {
      const auditLog = await findRecentAuditLog(
        message.guild,
        AuditLogEvent.MessageDelete,
        message.author.id,
        800
      );

      if (auditLog.actorId) {
        actorId = auditLog.actorId;
        actorName = auditLog.actorName;
      }
    }

    logQueue.enqueue({
      category: 'messages',
      event_type: 'message_delete',
      guild_id: message.guild.id,
      channel_id: message.channel.id,
      channel_name: 'name' in message.channel ? message.channel.name : null,
      message_id: message.id,
      user_id: message.author?.id ?? null,
      user_name: message.author ? (message.author.tag || message.author.username) : 'Desconhecido',
      user_avatar_url: message.author?.displayAvatarURL() ?? null,
      actor_id: actorId,
      actor_name: actorName,
      occurred_at: new Date().toISOString(),
      payload: {
        content: message.content || null,
        attachments: message.attachments.map((a) => ({
          name: a.name,
          url: a.url,
          contentType: a.contentType,
        })),
      },
    });
  },
};
