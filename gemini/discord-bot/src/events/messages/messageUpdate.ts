import { Events, Message } from 'discord.js';
import { logQueue } from '../../services/logQueue';

export default {
  name: Events.MessageUpdate,
  async execute(oldMessage: Message, newMessage: Message) {
    if (!newMessage.guild) return;

    // Se o conteúdo não mudou (ex: apenas embeds ou pin), ignoramos para não poluir
    if (oldMessage.content === newMessage.content) return;

    const author = newMessage.author || oldMessage.author;

    logQueue.enqueue({
      category: 'messages',
      event_type: 'message_edit',
      guild_id: newMessage.guild.id,
      channel_id: newMessage.channel.id,
      channel_name: 'name' in newMessage.channel ? newMessage.channel.name : null,
      message_id: newMessage.id,
      user_id: author?.id ?? null,
      user_name: author ? (author.tag || author.username) : 'Desconhecido',
      user_avatar_url: author?.displayAvatarURL() ?? null,
      actor_id: author?.id ?? null,
      actor_name: author ? (author.tag || author.username) : null,
      occurred_at: new Date().toISOString(),
      payload: {
        content: newMessage.content || '',
        before: oldMessage.content || '',
        after: newMessage.content || '',
        attachments: newMessage.attachments.map((a) => ({
          name: a.name,
          url: a.url,
          contentType: a.contentType,
        })),
      },
    });
  },
};
