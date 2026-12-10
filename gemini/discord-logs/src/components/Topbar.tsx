import React from 'react';
import { Bell, ChevronDown } from 'lucide-react';
import { NavSection } from '@/types';

const sectionTitles: Record<NavSection, string> = {
  overview: 'Overview',
  messages: 'Message Logs',
  members: 'Member Logs',
  voice: 'Voice Logs',
  moderation: 'Moderation Logs',
  roles: 'Role Logs',
  channels: 'Channel Logs',
  settings: 'Settings',
};

interface TopbarProps {
  activeSection: NavSection;
  onMobileMenuToggle: () => void;
}

export default function Topbar({ activeSection }: TopbarProps) {
  return (
    <header className="h-[52px] border-b border-[#1a2838] flex items-center justify-between px-8 bg-[#080e18]/80 backdrop-blur-md sticky top-0 z-50">
      {/* Lado esquerdo da Topbar: Apenas o título da página como na imagem original */}
      <div className="flex items-center gap-3">
        <span className="text-[13px] font-medium text-[#7a93b0]">
          {sectionTitles[activeSection]}
        </span>
      </div>

      {/* Lado direito da Topbar: Notificações e Admin */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          className="w-8 h-8 bg-[#0d1623]/80 border border-[#1e2f42] rounded-lg flex items-center justify-center text-[#7a93b0] hover:text-white transition-colors cursor-pointer"
          title="Notificações"
        >
          <Bell size={15} />
        </button>

        <button
          type="button"
          className="flex items-center gap-2 bg-[#0d1623]/80 border border-[#1e2f42] rounded-lg px-2.5 py-1 text-[#e2eaf5] hover:bg-[#152336] transition-colors cursor-pointer"
        >
          <div className="w-5 h-5 rounded-full bg-[#3b4b5e] flex items-center justify-center font-heading font-semibold text-[10px] text-white">
            A
          </div>
          <span className="text-xs font-medium text-[#c8d9ec]">Admin</span>
          <ChevronDown size={12} className="text-[#647c98]" />
        </button>
      </div>
    </header>
  );
}
