import { Events, VoiceState } from 'discord.js';
import { logQueue } from '../../services/logQueue';

export default {
  name: Events.VoiceStateUpdate,
  async execute(oldState: VoiceState, newState: VoiceState) {
    const member = newState.member || oldState.member;
    if (!member) return;

    const guild = newState.guild;
    const user = member.user;

    // 1. Entrada num canal de voz
    if (!oldState.channelId && newState.channelId) {
      logQueue.enqueue({
        category: 'voice',
        event_type: 'voice_join',
        guild_id: guild.id,
        channel_id: newState.channelId,
        channel_name: newState.channel?.name || null,
        user_id: user.id,
        user_name: user.tag || user.username,
        user_avatar_url: member.displayAvatarURL(),
        actor_id: user.id,
        actor_name: user.tag || user.username,
        occurred_at: new Date().toISOString(),
        payload: {
          channel_id: newState.channelId,
          channel_name: newState.channel?.name,
          self_mute: newState.selfMute,
          self_deaf: newState.selfDeaf,
        },
      });
      return;
    }

    // 2. Saída de um canal de voz
    if (oldState.channelId && !newState.channelId) {
      logQueue.enqueue({
        category: 'voice',
        event_type: 'voice_leave',
        guild_id: guild.id,
        channel_id: oldState.channelId,
        channel_name: oldState.channel?.name || null,
        user_id: user.id,
        user_name: user.tag || user.username,
        user_avatar_url: member.displayAvatarURL(),
        actor_id: user.id,
        actor_name: user.tag || user.username,
        occurred_at: new Date().toISOString(),
        payload: {
          channel_id: oldState.channelId,
          channel_name: oldState.channel?.name,
        },
      });
      return;
    }

    // 3. Mudança de canal de voz (voice_move)
    if (oldState.channelId && newState.channelId && oldState.channelId !== newState.channelId) {
      logQueue.enqueue({
        category: 'voice',
        event_type: 'voice_move',
        guild_id: guild.id,
        channel_id: newState.channelId,
        channel_name: newState.channel?.name || null,
        user_id: user.id,
        user_name: user.tag || user.username,
        user_avatar_url: member.displayAvatarURL(),
        actor_id: user.id,
        actor_name: user.tag || user.username,
        occurred_at: new Date().toISOString(),
        payload: {
          old_channel_id: oldState.channelId,
          old_channel_name: oldState.channel?.name,
          new_channel_id: newState.channelId,
          new_channel_name: newState.channel?.name,
        },
      });
      return;
    }

    // 4. Alteração de Mute (server mute ou self mute)
    const oldMute = oldState.serverMute || oldState.selfMute;
    const newMute = newState.serverMute || newState.selfMute;
    if (oldMute !== newMute) {
      logQueue.enqueue({
        category: 'voice',
        event_type: 'voice_mute',
        guild_id: guild.id,
        channel_id: newState.channelId,
        channel_name: newState.channel?.name || null,
        user_id: user.id,
        user_name: user.tag || user.username,
        user_avatar_url: member.displayAvatarURL(),
        actor_id: user.id,
        actor_name: user.tag || user.username,
        occurred_at: new Date().toISOString(),
        payload: {
          channel_id: newState.channelId,
          channel_name: newState.channel?.name,
          is_muted: !!newMute,
          self_mute: newState.selfMute ?? false,
          server_mute: newState.serverMute ?? false,
        },
      });
    }

    // 5. Alteração de Deafen (server deaf ou self deaf)
    const oldDeaf = oldState.serverDeaf || oldState.selfDeaf;
    const newDeaf = newState.serverDeaf || newState.selfDeaf;
    if (oldDeaf !== newDeaf) {
      logQueue.enqueue({
        category: 'voice',
        event_type: 'voice_deafen',
        guild_id: guild.id,
        channel_id: newState.channelId,
        channel_name: newState.channel?.name || null,
        user_id: user.id,
        user_name: user.tag || user.username,
        user_avatar_url: member.displayAvatarURL(),
        actor_id: user.id,
        actor_name: user.tag || user.username,
        occurred_at: new Date().toISOString(),
        payload: {
          channel_id: newState.channelId,
          channel_name: newState.channel?.name,
          is_deafened: !!newDeaf,
          self_deaf: newState.selfDeaf ?? false,
          server_deaf: newState.serverDeaf ?? false,
        },
      });
    }
  },
};
