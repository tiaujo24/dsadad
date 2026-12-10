/**
 * Categorias permitidas na tabela discord_log_events pela restrição CHECK da base de dados.
 */
export type LogCategory =
  | 'messages'
  | 'members'
  | 'voice'
  | 'moderation'
  | 'roles'
  | 'channels';

/**
 * Event Types normalizados em snake_case
 */
export type MessageEventType = 'message_delete' | 'message_edit' | 'message_create';
export type MemberEventType = 'member_join' | 'member_leave' | 'member_update';
export type VoiceEventType = 'voice_join' | 'voice_leave' | 'voice_move' | 'voice_mute' | 'voice_deafen';
export type ModerationEventType = 'member_ban' | 'member_unban' | 'member_kick' | 'member_timeout' | 'member_untimeout';
export type RoleEventType = 'role_create' | 'role_update' | 'role_delete' | 'role_assign' | 'role_remove';
export type ChannelEventType = 'channel_create' | 'channel_update' | 'channel_delete';

export type LogEventType =
  | MessageEventType
  | MemberEventType
  | VoiceEventType
  | ModerationEventType
  | RoleEventType
  | ChannelEventType
  | string;

/**
 * Interface estrita para inserção na tabela public.discord_log_events
 */
export interface DiscordLogEventInsert {
  id?: string;
  source?: string;
  category: LogCategory;
  event_type: LogEventType;
  guild_id?: string | null;
  channel_id?: string | null;
  channel_name?: string | null;
  message_id?: string | null;
  user_id?: string | null;
  user_name?: string | null;
  user_avatar_url?: string | null;
  actor_id?: string | null;
  actor_name?: string | null;
  occurred_at: string; // ISO 8601
  payload?: Record<string, any>;
}

/**
 * Interface do modelo retornado pelo banco
 */
export interface DiscordLogEvent extends DiscordLogEventInsert {
  id: string;
  source: string;
  created_at: string;
}
