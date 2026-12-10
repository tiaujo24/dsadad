import React from 'react';
import { X, MessageSquare, Users, Mic2, ShieldAlert, Shield, Hash, User, Calendar } from 'lucide-react';
import { DiscordLogEvent, EventCategory } from '@/types';
import { formatEventType, formatDate, getEventColor, colorMap } from '@/utils/format';

interface EventModalProps {
  event: DiscordLogEvent | null;
  onClose: () => void;
}

function getCategoryIcon(cat: EventCategory) {
  const size = 22;
  switch (cat) {
    case 'messages': return <MessageSquare size={size} />;
    case 'members': return <Users size={size} />;
    case 'voice': return <Mic2 size={size} />;
    case 'moderation': return <ShieldAlert size={size} />;
    case 'roles': return <Shield size={size} />;
    case 'channels': return <Hash size={size} />;
  }
}

export default function EventModal({ event, onClose }: EventModalProps) {
  if (!event) return null;
  const colorKey = getEventColor(event.event_type, event.category);
  const color = colorMap[colorKey];
  const formattedType = formatEventType(event.event_type);

  return (
    <div className="modal-overlay" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="modal-content">
        {/* Header */}
        <div style={{ padding: '20px 24px', borderBottom: '1px solid rgba(34,50,70,0.5)', display: 'flex', alignItems: 'center', gap: 14 }}>
          <div style={{ width: 48, height: 48, background: color.bg, border: `1px solid ${color.border}`, borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', color: color.text, flexShrink: 0 }}>
            {getCategoryIcon(event.category)}
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontFamily: '"Space Grotesk", sans-serif', fontWeight: 700, fontSize: 17, color: '#e2eaf5', marginBottom: 3 }}>{formattedType}</div>
            <div style={{ display: 'inline-flex', alignItems: 'center', padding: '2px 8px', borderRadius: 20, background: color.bg, border: `1px solid ${color.border}`, fontSize: 11, fontWeight: 500, color: color.text }}>{event.category}</div>
          </div>
          <button onClick={onClose} style={{ width: 32, height: 32, background: 'rgba(34,50,70,0.4)', border: '1px solid rgba(34,50,70,0.6)', borderRadius: 7, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: '#7a93b0' }}>
            <X size={16} />
          </button>
        </div>

        {/* Detail grid */}
        <div style={{ padding: '20px 24px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 20 }}>
            {[
              { label: 'Utilizador', value: event.user_name || '—', icon: <User size={12} /> },
              { label: 'ID do Utilizador', value: event.user_id || '—', icon: <Hash size={12} /> },
              { label: 'Canal', value: event.channel_name || '—', icon: <Hash size={12} /> },
              { label: 'ID do Canal', value: event.channel_id || '—', icon: <Hash size={12} /> },
              { label: 'Actor', value: event.actor_name || '—', icon: <User size={12} /> },
              { label: 'Data e Hora', value: formatDate(event.occurred_at), icon: <Calendar size={12} /> },
            ].map((field) => (
              <div key={field.label} style={{ background: 'rgba(13,22,35,0.6)', border: '1px solid rgba(34,50,70,0.5)', borderRadius: 8, padding: '10px 12px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 10, fontWeight: 600, color: '#4a6580', letterSpacing: '0.06em', marginBottom: 4, textTransform: 'uppercase' }}>{field.icon} {field.label}</div>
                <div style={{ fontSize: 12, fontWeight: 500, color: '#c8d9ec', wordBreak: 'break-all' }}>{field.value}</div>
              </div>
            ))}
          </div>

          <div style={{ background: 'rgba(28,224,189,0.05)', border: '1px solid rgba(28,224,189,0.15)', borderRadius: 8, padding: '10px 14px', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#1ce0bd', flexShrink: 0 }} />
            <span style={{ fontSize: 11, color: '#7a93b0' }}>Evento recolhido em {formatDate(event.created_at)} · Fonte: {event.source}</span>
          </div>

          <div>
            <div style={{ fontSize: 11, fontWeight: 600, color: '#4a6580', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 8 }}>Payload Completo</div>
            <pre className="code-block">{JSON.stringify(event.payload, null, 2)}</pre>
          </div>
        </div>

        {/* Footer */}
        <div style={{ padding: '14px 24px', borderTop: '1px solid rgba(34,50,70,0.5)', display: 'flex', justifyContent: 'flex-end' }}>
          <button onClick={onClose} className="btn-secondary" style={{ fontSize: 13 }}>Fechar detalhes</button>
        </div>
      </div>
    </div>
  );
}
