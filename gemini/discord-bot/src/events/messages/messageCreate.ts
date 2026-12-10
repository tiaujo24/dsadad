import { Events, Message } from 'discord.js';
import { logQueue } from '../../services/logQueue';
import { config } from '../../config/env';
import { processMessageSecurity } from '../../services/security';

export default {
  name: Events.MessageCreate,
  async execute(message: Message) {
    if (!message.guild || message.author.bot) return;

    // 1. Processa proteções ativas de segurança (Honeypot, Phishing, NSFW, Spam, Anti-Raid)
    const interceptedBySecurity = await processMessageSecurity(message);
    if (interceptedBySecurity) {
      return; // Mensagem maliciosa bloqueada e tratada
    }

    // 2. Apenas regista criação normal de mensagem se expressamente habilitado
    if (!config.logging.logMessageCreate) return;

    logQueue.enqueue({
      category: 'messages',
      event_type: 'message_create',
      guild_id: message.guild.id,
      channel_id: message.channel.id,
      channel_name: 'name' in message.channel ? message.channel.name : null,
      message_id: message.id,
      user_id: message.author.id,
      user_name: message.author.tag || message.author.username,
      user_avatar_url: message.author.displayAvatarURL(),
      actor_id: message.author.id,
      actor_name: message.author.tag || message.author.username,
      occurred_at: new Date().toISOString(),
      payload: {
        content: message.content || '',
        attachments: message.attachments.map((a) => ({
          name: a.name,
          url: a.url,
          contentType: a.contentType,
        })),
      },
    });
  },
};
