export type EventCategory = 'messages' | 'members' | 'voice' | 'moderation' | 'roles' | 'channels';

export interface DiscordLogEvent {
  id: string;
  source: string;
  category: EventCategory;
  event_type: string;
  guild_id: string | null;
  channel_id: string | null;
  channel_name: string | null;
  message_id: string | null;
  user_id: string | null;
  user_name: string | null;
  user_avatar_url: string | null;
  actor_id: string | null;
  actor_name: string | null;
  occurred_at: string;
  payload: Record<string, unknown>;
  created_at: string;
}

export type NavSection =
  | 'overview'
  | 'messages'
  | 'members'
  | 'voice'
  | 'moderation'
  | 'roles'
  | 'channels'
  | 'settings';
