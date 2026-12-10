import { EventCategory } from '@/types';

export function formatEventType(eventType: string): string {
  return eventType
    .split('_')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

export function formatDate(dateStr: string): string {
  return new Intl.DateTimeFormat('pt-PT', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).format(new Date(dateStr));
}

export function formatDateShort(dateStr: string): string {
  return new Intl.DateTimeFormat('pt-PT', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(new Date(dateStr));
}

export type EventColorKey = 'red' | 'yellow' | 'green' | 'violet' | 'blue';

export function getEventColor(eventType: string, category: EventCategory): EventColorKey {
  const lower = eventType.toLowerCase();
  if (/deleted|banned|removed|kicked|left/.test(lower)) return 'red';
  if (/updated|changed|edited|modified/.test(lower)) return 'yellow';
  if (/created|joined|added|connected/.test(lower)) return 'green';
  if (category === 'voice') return 'violet';
  return 'blue';
}

export const colorMap: Record<EventColorKey, { bg: string; text: string; border: string }> = {
  red:    { bg: 'rgba(255,89,102,0.12)', text: '#ff5966', border: 'rgba(255,89,102,0.3)' },
  yellow: { bg: 'rgba(255,202,62,0.12)', text: '#ffca3e', border: 'rgba(255,202,62,0.3)' },
  green:  { bg: 'rgba(28,224,189,0.12)', text: '#1ce0bd', border: 'rgba(28,224,189,0.3)' },
  violet: { bg: 'rgba(133,95,255,0.12)', text: '#855fff', border: 'rgba(133,95,255,0.3)' },
  blue:   { bg: 'rgba(67,173,255,0.12)', text: '#43adff', border: 'rgba(67,173,255,0.3)' },
};

export function getCategoryLabel(cat: EventCategory): string {
  const map: Record<EventCategory, string> = {
    messages: 'Mensagens',
    members: 'Membros',
    voice: 'Voz',
    moderation: 'Moderação',
    roles: 'Cargos',
    channels: 'Canais',
  };
  return map[cat] ?? cat;
}
