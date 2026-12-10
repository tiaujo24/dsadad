import { Message } from 'discord.js';
import { logQueue } from '../logQueue';
import { config } from '../../config/env';

export class HoneypotService {
  /**
   * Verifica se a mensagem foi enviada no canal isco (honeypot)
   */
  public async handleMessage(message: Message): Promise<boolean> {
    if (!message.guild || message.author.bot) return false;

    const honeypotId = config.security.honeypotChannelId;
    if (!honeypotId || message.channel.id !== honeypotId) {
      return false;
    }

    console.warn(`[Honeypot] 🪤 INVASOR CAIU NA ARMADILHA! Utilizador: ${message.author.tag} (${message.author.id}) no canal isco.`);

    // 1. Apaga imediatamente a mensagem
    await message.delete().catch(() => null);

    let actionTaken = 'banned';

    // 2. Bane o membro imediatamente
    try {
      if (message.member?.bannable) {
        await message.guild.members.ban(message.author.id, {
          reason: 'Honeypot: Mensagem enviada em canal proibido exclusivo para deteção de bots maliciosos e contas comprometidas.',
        });
      } else if (message.member?.moderatable) {
        await message.member.timeout(1000 * 60 * 60 * 24, 'Honeypot: Ação de risco elevado.');
        actionTaken = 'timed_out';
      }
    } catch (err: any) {
      console.error('[Honeypot] Falha ao punir autor do honeypot:', err.message);
      actionTaken = 'failed_to_punish';
    }

    // 3. Regista log de segurança no Supabase
    logQueue.enqueue({
      category: 'moderation',
      event_type: 'security_honeypot',
      guild_id: message.guild.id,
      channel_id: message.channel.id,
      channel_name: 'name' in message.channel ? message.channel.name : 'honeypot',
      user_id: message.author.id,
      user_name: message.author.tag || message.author.username,
      user_avatar_url: message.author.displayAvatarURL(),
      actor_id: message.client.user?.id || null,
      actor_name: 'Honeypot Defense',
      occurred_at: new Date().toISOString(),
      payload: {
        threat: 'honeypot_trap_triggered',
        channel_id: message.channel.id,
        content_sample: message.content.slice(0, 80),
        action_taken: actionTaken,
      },
    });

    return true;
  }
}

export const honeypotService = new HoneypotService();
