import React, { useState } from 'react';
import {
  Bot,
  Database,
  Plus,
  HelpCircle,
  Zap,
  CheckCircle2,
  X,
  Copy,
  Check,
  Server,
  Key,
} from 'lucide-react';
import { useEvents } from '@/hooks/useEvents';

export default function SettingsPage() {
  const { events } = useEvents();
  const [showAddBotModal, setShowAddBotModal] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Group events by category
  const counts = {
    messages: events.filter((e) => e.category === 'messages').length,
    members: events.filter((e) => e.category === 'members').length,
    voice: events.filter((e) => e.category === 'voice').length,
    moderation: events.filter((e) => e.category === 'moderation').length,
    roles: events.filter((e) => e.category === 'roles').length,
    channels: events.filter((e) => e.category === 'channels').length,
  };

  const handleCopy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <div className="flex items-center gap-2 text-xs font-semibold text-[#1ce0bd] uppercase tracking-wider mb-2">
          <Zap size={14} className="stroke-[2.5]" />
          <span>Configuração do painel</span>
        </div>
        <h1 className="text-2xl font-bold font-heading text-white tracking-tight">
          Definições
        </h1>
        <p className="text-sm text-[#7a93b0] mt-1">
          Centraliza as configurações do painel e das fontes de eventos.
        </p>
      </div>

      {/* 2 Main Settings Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Card 1: Bot Discord */}
        <div className="bg-[#0b131e]/90 border border-[#1a2838] rounded-xl p-5 shadow-lg flex flex-col justify-between">
          <div>
            {/* Header */}
            <div className="flex items-start gap-3.5 mb-6">
              <div className="w-10 h-10 rounded-lg bg-[rgba(28,224,189,0.12)] border border-[rgba(28,224,189,0.25)] flex items-center justify-center text-[#1ce0bd] shrink-0">
                <Bot size={20} />
              </div>
              <div>
                <h2 className="text-sm font-semibold text-white tracking-wide">
                  Bot Discord
                </h2>
                <p className="text-xs text-[#6e87a3] mt-0.5">
                  Adiciona ou liga uma fonte autorizada de eventos Discord.
                </p>
              </div>
            </div>

            {/* Inner Box */}
            <div className="bg-[#080e18] border border-[#162334] rounded-lg p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
              <div>
                <div className="text-xs font-semibold text-[#e2eaf5]">
                  Fonte de eventos
                </div>
                <div className="text-xs text-[#6e87a3] mt-0.5">
                  Nenhum bot foi ligado a este painel.
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowAddBotModal(true)}
                className="px-3.5 py-2 bg-[#1ce0bd] hover:bg-[#26ddb5] text-[#080e18] rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer shadow-sm shadow-[#1ce0bd]/20 shrink-0"
              >
                <Plus size={14} className="stroke-[2.5]" />
                <span>Adicionar bot</span>
              </button>
            </div>
          </div>

          {/* Footer note */}
          <div className="flex items-start gap-2 text-xs text-[#526a85] pt-3 border-t border-[#142030]">
            <HelpCircle size={14} className="shrink-0 mt-0.5 text-[#3b5168]" />
            <span>
              Os registos só aparecem depois de o bot começar a recolher eventos.
            </span>
          </div>
        </div>

        {/* Card 2: Armazenamento */}
        <div className="bg-[#0b131e]/90 border border-[#1a2838] rounded-xl p-5 shadow-lg flex flex-col justify-between">
          <div>
            {/* Header */}
            <div className="flex items-start gap-3.5 mb-6">
              <div className="w-10 h-10 rounded-lg bg-[rgba(67,173,255,0.12)] border border-[rgba(67,173,255,0.25)] flex items-center justify-center text-[#43adff] shrink-0">
                <Database size={20} />
              </div>
              <div>
                <h2 className="text-sm font-semibold text-white tracking-wide">
                  Armazenamento
                </h2>
                <p className="text-xs text-[#6e87a3] mt-0.5">
                  Os eventos são organizados por origem e categoria.
                </p>
              </div>
            </div>

            {/* Inner Box */}
            <div className="bg-[#080e18] border border-[#162334] rounded-lg p-4 flex items-center justify-between mb-4">
              <div>
                <div className="text-xs font-semibold text-[#e2eaf5]">
                  Eventos guardados
                </div>
                <div className="text-xs text-[#6e87a3] mt-0.5">
                  Mensagens, membros, voz, moderação, cargos e canais
                </div>
              </div>
              <div className="text-xs font-medium text-[#1ce0bd] font-mono shrink-0">
                {events.length} eventos
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Add Bot Instruction Modal */}
      {showAddBotModal && (
        <div
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowAddBotModal(false);
          }}
        >
          <div className="bg-[#0d1623] border border-[#223246] rounded-xl max-w-lg w-full p-6 shadow-2xl relative">
            <button
              onClick={() => setShowAddBotModal(false)}
              className="absolute right-4 top-4 text-[#6e87a3] hover:text-white p-1 rounded transition-colors"
            >
              <X size={18} />
            </button>

            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-lg bg-[rgba(28,224,189,0.12)] border border-[rgba(28,224,189,0.25)] flex items-center justify-center text-[#1ce0bd]">
                <Server size={20} />
              </div>
              <div>
                <h3 className="text-base font-bold font-heading text-white">
                  Ligar Bot Discord
                </h3>
                <p className="text-xs text-[#7a93b0]">
                  Instruções para ligar o teu bot externo ao painel
                </p>
              </div>
            </div>

            <div className="space-y-4 text-xs text-[#9eb4cb]">
              <p>
                O painel de monitorização lê diretamente da tabela{' '}
                <code className="px-1.5 py-0.5 bg-[#080e18] text-[#1ce0bd] rounded font-mono">
                  discord_log_events
                </code>
                . O teu bot Discord (ex: discord.js ou discord.py) deve inserir os eventos com a chave{' '}
                <strong className="text-white">service_role</strong>.
              </p>

              <div className="bg-[#080e18] border border-[#1a2838] rounded-lg p-3 space-y-2">
                <div className="flex items-center justify-between text-[#7a93b0] text-[11px] font-semibold uppercase tracking-wider">
                  <span className="flex items-center gap-1.5">
                    <Key size={12} /> Exemplo de inserção (JavaScript / TypeScript)
                  </span>
                  <button
                    onClick={() =>
                      handleCopy(
                        `await supabase.from('discord_log_events').insert({
  source: 'discord',
  category: 'messages',
  event_type: 'message_create',
  channel_id: message.channel.id,
  channel_name: message.channel.name,
  message_id: message.id,
  user_id: message.author.id,
  user_name: message.author.tag,
  occurred_at: new Date().toISOString(),
  payload: { content: message.content }
});`,
                        'code'
                      )
                    }
                    className="text-[#1ce0bd] hover:underline flex items-center gap-1"
                  >
                    {copiedKey === 'code' ? (
                      <>
                        <Check size={12} /> Copiado
                      </>
                    ) : (
                      <>
                        <Copy size={12} /> Copiar
                      </>
                    )}
                  </button>
                </div>
                <pre className="font-mono text-[11px] text-[#c7d9ec] overflow-x-auto p-2 bg-[#05080f] rounded">
{`await supabase.from('discord_log_events').insert({
  source: 'discord',
  category: 'messages',
  event_type: 'message_create',
  channel_id: message.channel.id,
  channel_name: message.channel.name,
  message_id: message.id,
  user_id: message.author.id,
  user_name: message.author.tag,
  occurred_at: new Date().toISOString(),
  payload: { content: message.content }
});`}
                </pre>
              </div>

              <div className="bg-[rgba(28,224,189,0.06)] border border-[rgba(28,224,189,0.2)] rounded-lg p-3 text-[#1ce0bd]">
                Assim que o bot inserir eventos com sucesso, o painel atualizará em tempo real via PostgreSQL Changes / Realtime.
              </div>
            </div>

            <div className="mt-6 flex justify-end">
              <button
                onClick={() => setShowAddBotModal(false)}
                className="px-4 py-2 bg-[#1ce0bd] hover:bg-[#26ddb5] text-[#080e18] rounded-lg text-xs font-semibold cursor-pointer transition-colors"
              >
                Compreendido
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
