import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { DiscordLogEvent } from '@/types';

export function useEvents() {
  const [events, setEvents] = useState<DiscordLogEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchEvents() {
      setLoading(true);
      const { data, error: err } = await supabase
        .from('discord_log_events')
        .select('*')
        .order('occurred_at', { ascending: false })
        .limit(500);

      if (err) {
        setError(err.message);
      } else {
        setEvents((data as DiscordLogEvent[]) ?? []);
      }
      setLoading(false);
    }

    fetchEvents();

    const channel = supabase
      .channel('discord_log_events_realtime')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'discord_log_events' },
        (payload) => {
          setEvents((prev) => [payload.new as DiscordLogEvent, ...prev].slice(0, 500));
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  return { events, loading, error };
}
