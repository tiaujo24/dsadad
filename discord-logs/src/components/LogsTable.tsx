import React, { useState, useMemo } from 'react';
import {
  Search,
  SlidersHorizontal,
  ChevronLeft,
  ChevronRight,
  Activity,
  MoreVertical,
  Hash,
  User,
  Zap,
} from 'lucide-react';
import { DiscordLogEvent, EventCategory } from '@/types';
import { useEvents } from '@/hooks/useEvents';
import { formatEventType, formatDate, getEventColor, colorMap } from '@/utils/format';
import EventModal from '@/components/EventModal';

interface LogsTableProps {
  category: EventCategory;
  title: string;
  description: string;
  icon: React.ReactNode;
  breadcrumb: string;
  emptyText: string;
}

const ITEMS_PER_PAGE = 15;

export default function LogsTable({
  category,
  title,
  description,
  breadcrumb,
  emptyText,
}: LogsTableProps) {
  const { events, loading } = useEvents();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedEventType, setSelectedEventType] = useState('ALL');
  const [selectedPeriod, setSelectedPeriod] = useState('ALL');
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedEvent, setSelectedEvent] = useState<DiscordLogEvent | null>(null);

  // Filter by category
  const categoryEvents = useMemo(() => {
    return events.filter((e) => e.category === category);
  }, [events, category]);

  // Unique event types for dropdown
  const uniqueEventTypes = useMemo(() => {
    const set = new Set<string>();
    categoryEvents.forEach((e) => set.add(e.event_type));
    return Array.from(set).sort();
  }, [categoryEvents]);

  // Filter by search, event_type, period
  const filteredEvents = useMemo(() => {
    const now = Date.now();
    return categoryEvents.filter((item) => {
      // Event type filter
      if (selectedEventType !== 'ALL' && item.event_type !== selectedEventType) {
        return false;
      }

      // Period filter
      if (selectedPeriod !== 'ALL') {
        const itemTime = new Date(item.occurred_at).getTime();
        const diffMs = now - itemTime;
        if (selectedPeriod === '1h' && diffMs > 3600 * 1000) return false;
        if (selectedPeriod === '24h' && diffMs > 24 * 3600 * 1000) return false;
        if (selectedPeriod === '7d' && diffMs > 7 * 24 * 3600 * 1000) return false;
        if (selectedPeriod === '30d' && diffMs > 30 * 24 * 3600 * 1000) return false;
      }

      // Text search
      if (!searchTerm.trim()) return true;
      const term = searchTerm.toLowerCase();
      const inType = item.event_type.toLowerCase().includes(term);
      const inChannel = item.channel_name?.toLowerCase().includes(term) ?? false;
      const inChannelId = item.channel_id?.toLowerCase().includes(term) ?? false;
      const inUserName = item.user_name?.toLowerCase().includes(term) ?? false;
      const inUserId = item.user_id?.toLowerCase().includes(term) ?? false;
      const inActor = item.actor_name?.toLowerCase().includes(term) ?? false;
      const inActorId = item.actor_id?.toLowerCase().includes(term) ?? false;
      let inPayload = false;
      try {
        inPayload = JSON.stringify(item.payload).toLowerCase().includes(term);
      } catch {
        // ignore
      }

      return (
        inType ||
        inChannel ||
        inChannelId ||
        inUserName ||
        inUserId ||
        inActor ||
        inActorId ||
        inPayload
      );
    });
  }, [categoryEvents, selectedEventType, selectedPeriod, searchTerm]);

  // Pagination calculation
  const totalPages = Math.max(1, Math.ceil(filteredEvents.length / ITEMS_PER_PAGE));
  const currentPageSafe = Math.min(currentPage, totalPages);
  const startIndex = (currentPageSafe - 1) * ITEMS_PER_PAGE;
  const paginatedEvents = filteredEvents.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <div className="flex items-center gap-2 text-xs font-semibold text-[#1ce0bd] uppercase tracking-wider mb-2">
          <Zap size={14} className="stroke-[2.5]" />
          <span>
            {breadcrumb} · registos separados
          </span>
        </div>
        <h1 className="text-2xl font-bold font-heading text-white tracking-tight">
          {title}
        </h1>
        <p className="text-sm text-[#7a93b0] mt-1">
          {description}
        </p>
      </div>

      {/* Main Table Card */}
      <div className="bg-[#0b131e]/90 border border-[#1a2838] rounded-xl overflow-hidden shadow-2xl backdrop-blur-sm">
        {/* Toolbar */}
        <div className="p-4 border-b border-[#1a2838] flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
          <div className="relative flex-1 max-w-xl">
            <Search
              size={15}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#566e8b]"
            />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Pesquisar utilizador, ID, canal ou evento..."
              className="w-full pl-10 pr-4 py-2 bg-[#080e18] border border-[#1e2f42] rounded-lg text-xs text-[#e2eaf5] placeholder-[#485e78] focus:outline-none focus:border-[#1ce0bd]/60 focus:ring-1 focus:ring-[#1ce0bd]/40 transition-colors"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Event Type Filter */}
            <select
              value={selectedEventType}
              onChange={(e) => {
                setSelectedEventType(e.target.value);
                setCurrentPage(1);
              }}
              className="px-3 py-2 bg-[#080e18] border border-[#1e2f42] rounded-lg text-xs text-[#9eb4cb] focus:outline-none focus:border-[#1ce0bd]/50 cursor-pointer"
            >
              <option value="ALL">Todos os eventos</option>
              {uniqueEventTypes.map((type) => (
                <option key={type} value={type}>
                  {formatEventType(type)}
                </option>
              ))}
            </select>

            {/* Period Filter */}
            <select
              value={selectedPeriod}
              onChange={(e) => {
                setSelectedPeriod(e.target.value);
                setCurrentPage(1);
              }}
              className="px-3 py-2 bg-[#080e18] border border-[#1e2f42] rounded-lg text-xs text-[#9eb4cb] focus:outline-none focus:border-[#1ce0bd]/50 cursor-pointer"
            >
              <option value="ALL">Qualquer período</option>
              <option value="1h">Última hora</option>
              <option value="24h">Últimas 24 horas</option>
              <option value="7d">Últimos 7 dias</option>
              <option value="30d">Últimos 30 dias</option>
            </select>

            {/* Filter Toggle Button */}
            <button
              type="button"
              onClick={() => {
                setSearchTerm('');
                setSelectedEventType('ALL');
                setSelectedPeriod('ALL');
                setCurrentPage(1);
              }}
              className="px-3 py-2 bg-[#080e18] hover:bg-[#121e2d] border border-[#1e2f42] rounded-lg text-xs text-[#9eb4cb] flex items-center gap-1.5 transition-colors cursor-pointer"
              title="Limpar filtros"
            >
              <SlidersHorizontal size={14} />
              <span>Filtros</span>
            </button>
          </div>
        </div>

        {/* Content Area */}
        <div className="min-h-[560px] flex flex-col justify-between">
          {loading ? (
            <div className="flex-1 flex flex-col items-center justify-center py-20 text-[#7a93b0]">
              <div className="w-8 h-8 border-2 border-[#1ce0bd] border-t-transparent rounded-full animate-spin mb-4" />
              <p className="text-xs text-[#6e87a3]">A carregar registos...</p>
            </div>
          ) : filteredEvents.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center py-24 text-center px-4">
              <Activity size={26} className="text-[#3b5168] stroke-[1.5] mb-3" />
              <p className="text-xs text-[#526b84] font-normal">
                {emptyText}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-[#162334] text-[#556e8a] font-medium uppercase tracking-wider text-[11px]">
                    <th className="py-3 px-4">Evento</th>
                    <th className="py-3 px-4">Utilizador / Alvo</th>
                    <th className="py-3 px-4">Canal</th>
                    <th className="py-3 px-4">Data e hora</th>
                    <th className="py-3 px-4 text-right"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#132030]">
                  {paginatedEvents.map((item) => {
                    const colorKey = getEventColor(item.event_type, item.category);
                    const color = colorMap[colorKey];

                    return (
                      <tr
                        key={item.id}
                        onClick={() => setSelectedEvent(item)}
                        className="hover:bg-[#0e1825] transition-colors cursor-pointer group"
                      >
                        {/* Evento */}
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-3">
                            <span
                              className="px-2 py-0.5 rounded text-[11px] font-semibold border flex items-center gap-1.5"
                              style={{
                                backgroundColor: color.bg,
                                color: color.text,
                                borderColor: color.border,
                              }}
                            >
                              <span
                                className="w-1.5 h-1.5 rounded-full"
                                style={{ backgroundColor: color.text }}
                              />
                              {formatEventType(item.event_type)}
                            </span>
                            {item.actor_name && (
                              <span className="text-[11px] text-[#7189a5]">
                                por <span className="text-[#a8c0dc]">{item.actor_name}</span>
                              </span>
                            )}
                          </div>
                        </td>

                        {/* Utilizador / Alvo */}
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-2">
                            <div className="w-6 h-6 rounded-full bg-[#132030] border border-[#21354a] flex items-center justify-center text-[#7a93b0] shrink-0">
                              <User size={12} />
                            </div>
                            <div className="min-w-0">
                              <div className="font-medium text-[#dce7f5] truncate">
                                {item.user_name || 'Desconhecido'}
                              </div>
                              {item.user_id && (
                                <div className="text-[10px] text-[#556e8a] font-mono truncate">
                                  {item.user_id}
                                </div>
                              )}
                            </div>
                          </div>
                        </td>

                        {/* Canal */}
                        <td className="py-3 px-4">
                          {item.channel_name ? (
                            <div className="flex items-center gap-1 text-[#8fa7c2]">
                              <Hash size={13} className="text-[#556e8a]" />
                              <span>{item.channel_name}</span>
                            </div>
                          ) : (
                            <span className="text-[#43576e]">—</span>
                          )}
                        </td>

                        {/* Data e hora */}
                        <td className="py-3 px-4 text-[#7a93b0] whitespace-nowrap">
                          {formatDate(item.occurred_at)}
                        </td>

                        {/* Menu */}
                        <td className="py-3 px-4 text-right">
                          <button
                            type="button"
                            className="p-1 text-[#556e8a] hover:text-[#dce7f5] transition-colors rounded"
                          >
                            <MoreVertical size={14} />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {/* Table Footer / Pagination */}
          <div className="p-3.5 border-t border-[#1a2838] bg-[#09101a]/70 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#556d86]">
            <div>
              A mostrar{' '}
              <span className="text-[#7d97b3]">
                {filteredEvents.length === 0 ? 0 : startIndex + 1}
              </span>{' '}
              de{' '}
              <span className="text-[#7d97b3]">{filteredEvents.length}</span>{' '}
              eventos desta categoria
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPageSafe <= 1}
                className="w-7 h-7 rounded border border-[#1e2f42] bg-[#0d1623] hover:bg-[#152336] disabled:opacity-40 disabled:hover:bg-[#0d1623] flex items-center justify-center text-[#9eb4cb] transition-colors cursor-pointer"
              >
                <ChevronLeft size={14} />
              </button>

              {Array.from({ length: totalPages }).map((_, i) => {
                const pageNum = i + 1;
                // Only render pages close to current page
                if (
                  pageNum === 1 ||
                  pageNum === totalPages ||
                  (pageNum >= currentPageSafe - 1 && pageNum <= currentPageSafe + 1)
                ) {
                  return (
                    <button
                      key={pageNum}
                      type="button"
                      onClick={() => setCurrentPage(pageNum)}
                      className={`w-7 h-7 rounded text-xs font-semibold transition-colors cursor-pointer ${
                        pageNum === currentPageSafe
                          ? 'bg-[#1ce0bd] text-[#080e18] shadow-sm shadow-[#1ce0bd]/20'
                          : 'border border-[#1e2f42] bg-[#0d1623] hover:bg-[#152336] text-[#9eb4cb]'
                      }`}
                    >
                      {pageNum}
                    </button>
                  );
                }
                if (
                  (pageNum === 2 && currentPageSafe > 3) ||
                  (pageNum === totalPages - 1 && currentPageSafe < totalPages - 2)
                ) {
                  return (
                    <span key={pageNum} className="px-1 text-[#455b74]">
                      ...
                    </span>
                  );
                }
                return null;
              })}

              <button
                type="button"
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={currentPageSafe >= totalPages}
                className="w-7 h-7 rounded border border-[#1e2f42] bg-[#0d1623] hover:bg-[#152336] disabled:opacity-40 disabled:hover:bg-[#0d1623] flex items-center justify-center text-[#9eb4cb] transition-colors cursor-pointer"
              >
                <ChevronRight size={14} />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Detail Modal */}
      {selectedEvent && (
        <EventModal
          event={selectedEvent}
          onClose={() => setSelectedEvent(null)}
        />
      )}
    </div>
  );
}
