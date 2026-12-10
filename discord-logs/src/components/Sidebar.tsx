import React from 'react';
import {
  Zap, LayoutDashboard, MessageSquare, Users, Mic2,
  ShieldAlert, Shield, Hash, Settings, HelpCircle,
  LogOut, ChevronDown,
} from 'lucide-react';
import { NavSection } from '@/types';

interface SidebarProps {
  activeSection: NavSection;
  onNavigate: (section: NavSection) => void;
  onLogout: () => void;
  mobileOpen: boolean;
  onMobileToggle: () => void;
}

const navItems: Array<{ id: NavSection; label: string; icon: React.ReactNode }> = [
  { id: 'overview', label: 'Overview', icon: <LayoutDashboard size={16} /> },
  { id: 'messages', label: 'Message Logs', icon: <MessageSquare size={16} /> },
  { id: 'members', label: 'Member Logs', icon: <Users size={16} /> },
  { id: 'voice', label: 'Voice Logs', icon: <Mic2 size={16} /> },
  { id: 'moderation', label: 'Moderation Logs', icon: <ShieldAlert size={16} /> },
  { id: 'roles', label: 'Role Logs', icon: <Shield size={16} /> },
  { id: 'channels', label: 'Channel Logs', icon: <Hash size={16} /> },
];

export default function Sidebar({ activeSection, onNavigate, onLogout, mobileOpen, onMobileToggle }: SidebarProps) {
  return (
    <>
      {mobileOpen && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(8,14,24,0.7)', zIndex: 99 }} onClick={onMobileToggle} />
      )}
      <aside
        className={`sidebar ${mobileOpen ? 'open' : ''}`}
        style={{ position: 'fixed', top: 0, left: 0, bottom: 0, width: 220, background: 'linear-gradient(180deg, #0d1623 0%, #080e18 100%)', borderRight: '1px solid #223246', display: 'flex', flexDirection: 'column', zIndex: 100, overflowY: 'auto' }}
      >
        {/* Logo */}
        <div style={{ padding: '16px 16px 12px', borderBottom: '1px solid rgba(34,50,70,0.5)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
            <div style={{ width: 28, height: 28, background: 'linear-gradient(135deg, #1ce0bd, #26ddb5)', borderRadius: 7, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Zap size={14} color="#080e18" strokeWidth={2.5} />
            </div>
            <div>
              <div style={{ fontFamily: '"Space Grotesk", sans-serif', fontWeight: 700, fontSize: 13, color: '#e2eaf5', letterSpacing: '-0.01em' }}>Discord Logs</div>
              <div style={{ fontSize: 10, color: '#4a6580' }}>Server Monitor</div>
            </div>
          </div>
          {/* Server info */}
          <div style={{ background: 'rgba(13,22,35,0.6)', border: '1px solid rgba(34,50,70,0.6)', borderRadius: 8, padding: '8px 10px', display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
            <div style={{ width: 28, height: 28, borderRadius: 6, background: 'linear-gradient(135deg, #1a3a2a, #0d2a1f)', border: '1px solid rgba(28,224,189,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: '"Space Grotesk", sans-serif', fontWeight: 700, fontSize: 11, color: '#1ce0bd', flexShrink: 0 }}>N</div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 12, fontWeight: 600, color: '#e2eaf5' }}>Servidor Discord</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#1ce0bd' }} className="pulse" />
                <span style={{ fontSize: 10, color: '#4a6580' }}>Monitorização</span>
              </div>
            </div>
            <ChevronDown size={12} color="#4a6580" />
          </div>
        </div>

        {/* Nav */}
        <nav style={{ padding: '10px 10px 6px', flex: 1 }}>
          <div style={{ fontSize: 10, fontWeight: 600, color: '#4a6580', letterSpacing: '0.08em', padding: '0 6px', marginBottom: 6 }}>PAINEL</div>
          {navItems.map((item) => (
            <button
              key={item.id}
              className={`nav-item ${activeSection === item.id ? 'active' : ''}`}
              onClick={() => {
                onNavigate(item.id);
                if (mobileOpen) onMobileToggle();
              }}
              style={{ width: '100%', border: activeSection === item.id ? undefined : 'none', textAlign: 'left', marginBottom: 2, background: 'none' }}
            >
              {item.icon} {item.label}
            </button>
          ))}
        </nav>

        {/* Bottom */}
        <div style={{ padding: '6px 10px 10px', borderTop: '1px solid rgba(34,50,70,0.5)' }}>
          <button
            className={`nav-item ${activeSection === 'settings' ? 'active' : ''}`}
            onClick={() => {
              onNavigate('settings');
              if (mobileOpen) onMobileToggle();
            }}
            style={{ width: '100%', border: activeSection === 'settings' ? undefined : 'none', textAlign: 'left', marginBottom: 2, background: 'none' }}
          >
            <Settings size={16} /> Definições
          </button>
          <button className="nav-item" style={{ width: '100%', border: 'none', textAlign: 'left', marginBottom: 8, background: 'none' }}>
            <HelpCircle size={16} /> Ajuda e suporte
          </button>
          <div style={{ background: 'rgba(13,22,35,0.6)', border: '1px solid rgba(34,50,70,0.5)', borderRadius: 8, padding: '8px 10px', display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
            <div style={{ width: 28, height: 28, borderRadius: 7, background: 'rgba(28,224,189,0.1)', border: '1px solid rgba(28,224,189,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: '"Space Grotesk", sans-serif', fontWeight: 700, fontSize: 11, color: '#1ce0bd' }}>A</div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 12, fontWeight: 600, color: '#e2eaf5' }}>Administrador</div>
              <div style={{ fontSize: 10, color: '#4a6580' }}>Acesso ao painel</div>
            </div>
            <span style={{ fontSize: 16, color: '#4a6580', cursor: 'pointer' }}>···</span>
          </div>
          <button className="nav-item" onClick={onLogout} style={{ width: '100%', border: 'none', textAlign: 'left', background: 'none', color: '#ff5966' }}>
            <LogOut size={16} /> Sair
          </button>
        </div>
      </aside>
    </>
  );
}
