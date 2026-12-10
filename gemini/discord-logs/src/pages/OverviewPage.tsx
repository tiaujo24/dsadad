import React, { useMemo } from 'react';
import {
  Users,
  Radio,
  MessageSquare,
  Trash2,
  Edit3,
  UserPlus,
  BarChart3,
  Activity,
  ShieldAlert,
  Clock,
  Zap,
} from 'lucide-react';
import { useEvents } from '@/hooks/useEvents';
import { formatEventType, formatDate, getEventColor, colorMap } from '@/utils/format';

export default function OverviewPage() {
  const { events, loading } = useEvents();

  // Statistics calculation from collected events
  const stats = useMemo(() => {
    let sentMessages = 0;
    let deletedMessages = 0;
    let editedMessages = 0;
    let joinedMembers = 0;

    events.forEach((ev) => {
      const type = ev.event_type.toLowerCase();
      if (type.includes('create') && ev.category === 'messages') {
        sentMessages++;
      }
      if (type.includes('delete') && ev.category === 'messages') {
        deletedMessages++;
      }
      if ((type.includes('edit') || type.includes('update')) && ev.category === 'messages') {
        editedMessages++;
      }
      if ((type.includes('join') || type.includes('add')) && ev.category === 'members') {
        joinedMembers++;
      }
    });

    return {
      sentMessages,
      deletedMessages,
      editedMessages,
      joinedMembers,
    };
  }, [events]);

  // Bottom panels data
  const recentEvents = useMemo(() => events.slice(0, 6), [events]);
  const moderationEvents = useMemo(
    () => events.filter((e) => e.category === 'moderation').slice(0, 5),
    [events]
  );
  const deletedOrEditedMessages = useMemo(
    () =>
      events
        .filter(
          (e) =>
            e.category === 'messages' &&
            (e.event_type.toLowerCase().includes('delete') ||
              e.event_type.toLowerCase().includes('edit') ||
              e.event_type.toLowerCase().includes('update'))
        )
        .slice(0, 5),
    [events]
  );

  const messageLogsCount = useMemo(
    () => events.filter((e) => e.category === 'messages').length,
    [events]
  );
  const memberLogsCount = useMemo(
    () => events.filter((e) => e.category === 'members').length,
    [events]
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2 text-xs font-semibold text-[#1ce0bd] uppercase tracking-wider mb-2">
          <Zap size={14} className="stroke-[2.5]" />
          <span>Visão geral do servidor</span>
        </div>
        <h1 className="text-2xl font-bold font-heading text-white tracking-tight">
          Overview
        </h1>
        <p className="text-sm text-[#7a93b0] mt-1">
          Acompanha os eventos recolhidos do teu servidor, num só lugar.
        </p>
      </div>

      {/* 6 Stats Cards Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3.5">
        {/* Total Membros */}
        <div className="bg-[#0b131e]/90 border border-[#1a2838] rounded-xl p-4 flex flex-col justify-between shadow-lg">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[11px] font-medium text-[#7a93b0]">Total de membros</span>
            <div className="w-7 h-7 rounded-lg bg-[rgba(133,95,255,0.12)] border border-[rgba(133,95,255,0.25)] flex items-center justify-center text-[#855fff]">
              <Users size={14} />
            </div>
          </div>
          <div>
            <div className="text-2xl font-bold font-heading text-white tracking-tight">—</div>
            <div className="flex items-center gap-1.5 mt-2 text-[10px] text-[#486380]">
              <Clock size={11} />
              <span>Dados recolhidos pelo bot</span>
            </div>
          </div>
        </div>

        {/* Membros Online */}
        <div className="bg-[#0b131e]/90 border border-[#1a2838] rounded-xl p-4 flex flex-col justify-between shadow-lg">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[11px] font-medium text-[#7a93b0]">Membros online</span>
            <div className="w-7 h-7 rounded-lg bg-[rgba(28,224,189,0.12)] border border-[rgba(28,224,189,0.25)] flex items-center justify-center text-[#1ce0bd]">
              <Radio size={14} />
            </div>
          </div>
          <div>
            <div className="text-2xl font-bold font-heading text-white tracking-tight">—</div>
            <div className="flex items-center gap-1.5 mt-2 text-[10px] text-[#486380]">
              <Clock size={11} />
              <span>Dados recolhidos pelo bot</span>
            </div>
          </div>
        </div>

        {/* Mensagens Enviadas */}
        <div className="bg-[#0b131e]/90 border border-[#1a2838] rounded-xl p-4 flex flex-col justify-between shadow-lg">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[11px] font-medium text-[#7a93b0]">Mensagens enviadas</span>
            <div className="w-7 h-7 rounded-lg bg-[rgba(67,173,255,0.12)] border border-[rgba(67,173,255,0.25)] flex items-center justify-center text-[#43adff]">
              <MessageSquare size={14} />
            </div>
          </div>
          <div>
            <div className="text-2xl font-bold font-heading text-white tracking-tight">
              {loading ? '...' : stats.sentMessages}
            </div>
            <div className="flex items-center gap-1.5 mt-2 text-[10px] text-[#486380]">
              <Clock size={11} />
              <span>Dados recolhidos pelo bot</span>
            </div>
          </div>
        </div>

        {/* Mensagens Apagadas */}
        <div className="bg-[#0b131e]/90 border border-[#1a2838] rounded-xl p-4 flex flex-col justify-between shadow-lg">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[11px] font-medium text-[#7a93b0]">Mensagens apagadas</span>
            <div className="w-7 h-7 rounded-lg bg-[rgba(255,89,102,0.12)] border border-[rgba(255,89,102,0.25)] flex items-center justify-center text-[#ff5966]">
              <Trash2 size={14} />
            </div>
          </div>
          <div>
            <div className="text-2xl font-bold font-heading text-white tracking-tight">
              {loading ? '...' : stats.deletedMessages}
            </div>
            <div className="flex items-center gap-1.5 mt-2 text-[10px] text-[#486380]">
              <Clock size={11} />
              <span>Dados recolhidos pelo bot</span>
            </div>
          </div>
        </div>

        {/* Mensagens Editadas */}
        <div className="bg-[#0b131e]/90 border border-[#1a2838] rounded-xl p-4 flex flex-col justify-between shadow-lg">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[11px] font-medium text-[#7a93b0]">Mensagens editadas</span>
            <div className="w-7 h-7 rounded-lg bg-[rgba(255,202,62,0.12)] border border-[rgba(255,202,62,0.25)] flex items-center justify-center text-[#ffca3e]">
              <Edit3 size={14} />
            </div>
          </div>
          <div>
            <div className="text-2xl font-bold font-heading text-white tracking-tight">
              {loading ? '...' : stats.editedMessages}
            </div>
            <div className="flex items-center gap-1.5 mt-2 text-[10px] text-[#486380]">
              <Clock size={11} />
              <span>Dados recolhidos pelo bot</span>
            </div>
          </div>
        </div>

        {/* Membros Entraram */}
        <div className="bg-[#0b131e]/90 border border-[#1a2838] rounded-xl p-4 flex flex-col justify-between shadow-lg">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[11px] font-medium text-[#7a93b0]">Membros entraram</span>
            <div className="w-7 h-7 rounded-lg bg-[rgba(28,224,189,0.12)] border border-[rgba(28,224,189,0.25)] flex items-center justify-center text-[#1ce0bd]">
              <UserPlus size={14} />
            </div>
          </div>
          <div>
            <div className="text-2xl font-bold font-heading text-white tracking-tight">
              {loading ? '...' : stats.joinedMembers}
            </div>
            <div className="flex items-center gap-1.5 mt-2 text-[10px] text-[#486380]">
              <Clock size={11} />
              <span>Dados recolhidos pelo bot</span>
            </div>
          </div>
        </div>
      </div>

      {/* Middle Row: 2 Activity Chart Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Atividade de mensagens */}
        <div className="bg-[#0b131e]/90 border border-[#1a2838] rounded-xl p-5 shadow-lg flex flex-col">
          <div className="flex items-center justify-between border-b border-[#162334] pb-4 mb-6">
            <div className="flex items-center gap-2.5">
              <div className="w-6 h-6 rounded-md bg-[rgba(28,224,189,0.12)] border border-[rgba(28,224,189,0.25)] flex items-center justify-center text-[#1ce0bd]">
                <BarChart3 size={13} />
              </div>
              <h2 className="text-xs font-semibold text-white tracking-wide">
                Atividade de mensagens
              </h2>
            </div>
            <span className="text-[11px] text-[#556e8a]">
              {messageLogsCount} registos
            </span>
          </div>

          <div className="flex-1 min-h-[160px] flex flex-col items-center justify-center text-center p-4">
            <BarChart3 size={28} className="text-[#2a3c50] mb-3 stroke-[1.2]" />
            <p className="text-xs text-[#556e8a] max-w-xs">
              O gráfico será preenchido quando existirem dados reais.
            </p>
          </div>
        </div>

        {/* Atividade de membros */}
        <div className="bg-[#0b131e]/90 border border-[#1a2838] rounded-xl p-5 shadow-lg flex flex-col">
          <div className="flex items-center justify-between border-b border-[#162334] pb-4 mb-6">
            <div className="flex items-center gap-2.5">
              <div className="w-6 h-6 rounded-md bg-[rgba(67,173,255,0.12)] border border-[rgba(67,173,255,0.25)] flex items-center justify-center text-[#43adff]">
                <Users size={13} />
              </div>
              <h2 className="text-xs font-semibold text-white tracking-wide">
                Atividade de membros
              </h2>
            </div>
            <span className="text-[11px] text-[#556e8a]">
              {memberLogsCount} registos
            </span>
          </div>

          <div className="flex-1 min-h-[160px] flex flex-col items-center justify-center text-center p-4">
            <BarChart3 size={28} className="text-[#2a3c50] mb-3 stroke-[1.2]" />
            <p className="text-xs text-[#556e8a] max-w-xs">
              O gráfico será preenchido quando existirem dados reais.
            </p>
          </div>
        </div>
      </div>

      {/* Bottom Row: 3 Panels */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Atividade recente */}
        <div className="bg-[#0b131e]/90 border border-[#1a2838] rounded-xl p-4 shadow-lg flex flex-col">
          <div className="flex items-center gap-2.5 border-b border-[#162334] pb-3 mb-3">
            <div className="w-5 h-5 rounded bg-[rgba(28,224,189,0.12)] text-[#1ce0bd] flex items-center justify-center">
              <Zap size={12} />
            </div>
            <h3 className="text-xs font-semibold text-white">Atividade recente</h3>
          </div>

          <div className="flex-1 min-h-[140px] flex flex-col justify-center">
            {recentEvents.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-6 text-center">
                <Activity size={22} className="text-[#2a3c50] mb-2 stroke-[1.5]" />
                <p className="text-xs text-[#556e8a]">Ainda não existem eventos recolhidos.</p>
              </div>
            ) : (
              <div className="space-y-2">
                {recentEvents.map((ev) => {
                  const color = colorMap[getEventColor(ev.event_type, ev.category)];
                  return (
                    <div
                      key={ev.id}
                      className="p-2 rounded-lg bg-[#080e18]/60 border border-[#162436] flex items-center justify-between text-xs"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className="w-1.5 h-1.5 rounded-full shrink-0"
                          style={{ backgroundColor: color.text }}
                        />
                        <span className="font-medium text-[#cddae8] truncate">
                          {formatEventType(ev.event_type)}
                        </span>
                        {ev.user_name && (
                          <span className="text-[11px] text-[#5e7794] truncate">
                            ({ev.user_name})
                          </span>
                        )}
                      </div>
                      <span className="text-[10px] text-[#556e8a] shrink-0 ml-2">
                        {formatDate(ev.occurred_at).split(' ')[1]}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Últimos eventos de moderação */}
        <div className="bg-[#0b131e]/90 border border-[#1a2838] rounded-xl p-4 shadow-lg flex flex-col">
          <div className="flex items-center gap-2.5 border-b border-[#162334] pb-3 mb-3">
            <div className="w-5 h-5 rounded bg-[rgba(28,224,189,0.12)] text-[#1ce0bd] flex items-center justify-center">
              <ShieldAlert size={12} />
            </div>
            <h3 className="text-xs font-semibold text-white">Últimos eventos de moderação</h3>
          </div>

          <div className="flex-1 min-h-[140px] flex flex-col justify-center">
            {moderationEvents.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-6 text-center">
                <Activity size={22} className="text-[#2a3c50] mb-2 stroke-[1.5]" />
                <p className="text-xs text-[#556e8a]">Sem eventos de moderação.</p>
              </div>
            ) : (
              <div className="space-y-2">
                {moderationEvents.map((ev) => {
                  const color = colorMap[getEventColor(ev.event_type, ev.category)];
                  return (
                    <div
                      key={ev.id}
                      className="p-2 rounded-lg bg-[#080e18]/60 border border-[#162436] flex items-center justify-between text-xs"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className="w-1.5 h-1.5 rounded-full shrink-0"
                          style={{ backgroundColor: color.text }}
                        />
                        <span className="font-medium text-[#cddae8] truncate">
                          {formatEventType(ev.event_type)}
                        </span>
                        {ev.user_name && (
                          <span className="text-[11px] text-[#5e7794] truncate">
                            {ev.user_name}
                          </span>
                        )}
                      </div>
                      <span className="text-[10px] text-[#556e8a] shrink-0 ml-2">
                        {formatDate(ev.occurred_at).split(' ')[1]}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Mensagens apagadas / editadas */}
        <div className="bg-[#0b131e]/90 border border-[#1a2838] rounded-xl p-4 shadow-lg flex flex-col">
          <div className="flex items-center gap-2.5 border-b border-[#162334] pb-3 mb-3">
            <div className="w-5 h-5 rounded bg-[rgba(28,224,189,0.12)] text-[#1ce0bd] flex items-center justify-center">
              <MessageSquare size={12} />
            </div>
            <h3 className="text-xs font-semibold text-white">Mensagens apagadas / editadas</h3>
          </div>

          <div className="flex-1 min-h-[140px] flex flex-col justify-center">
            {deletedOrEditedMessages.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-6 text-center">
                <Activity size={22} className="text-[#2a3c50] mb-2 stroke-[1.5]" />
                <p className="text-xs text-[#556e8a]">Sem mensagens apagadas ou editadas.</p>
              </div>
            ) : (
              <div className="space-y-2">
                {deletedOrEditedMessages.map((ev) => {
                  const color = colorMap[getEventColor(ev.event_type, ev.category)];
                  return (
                    <div
                      key={ev.id}
                      className="p-2 rounded-lg bg-[#080e18]/60 border border-[#162436] flex items-center justify-between text-xs"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className="w-1.5 h-1.5 rounded-full shrink-0"
                          style={{ backgroundColor: color.text }}
                        />
                        <span className="font-medium text-[#cddae8] truncate">
                          {formatEventType(ev.event_type)}
                        </span>
                        {ev.user_name && (
                          <span className="text-[11px] text-[#5e7794] truncate">
                            {ev.user_name}
                          </span>
                        )}
                      </div>
                      <span className="text-[10px] text-[#556e8a] shrink-0 ml-2">
                        {formatDate(ev.occurred_at).split(' ')[1]}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
