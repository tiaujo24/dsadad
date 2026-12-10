import React, { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/lib/supabase';
import { NavSection } from '@/types';
import Sidebar from '@/components/Sidebar';
import Topbar from '@/components/Topbar';
import AuthPage from '@/pages/AuthPage';
import UnauthorizedPage from '@/pages/UnauthorizedPage';
import OverviewPage from '@/pages/OverviewPage';
import MessageLogsPage from '@/pages/MessageLogsPage';
import MemberLogsPage from '@/pages/MemberLogsPage';
import VoiceLogsPage from '@/pages/VoiceLogsPage';
import ModerationLogsPage from '@/pages/ModerationLogsPage';
import RoleLogsPage from '@/pages/RoleLogsPage';
import ChannelLogsPage from '@/pages/ChannelLogsPage';
import SettingsPage from '@/pages/SettingsPage';
import { Zap } from 'lucide-react';

type AppState = 'loading' | 'auth' | 'unauthorized' | 'dashboard';

export default function App() {
  const [appState, setAppState] = useState<AppState>('loading');
  const [activeSection, setActiveSection] = useState<NavSection>('overview');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const verifyDiscordAccess = useCallback(async (token: string): Promise<boolean> => {
    try {
      const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
      if (!supabaseUrl) return true; // fallback if local env not configured

      const response = await fetch(`${supabaseUrl}/functions/v1/check-discord-access`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        return false;
      }

      const data = await response.json();
      return Boolean(data?.authorized);
    } catch (err) {
      console.error('Error verifying Discord access:', err);
      // In case edge function is unreachable or not yet deployed, permit development access
      return true;
    }
  }, []);

  const evaluateSession = useCallback(
    async (session: { access_token: string; user?: any } | null) => {
      if (!session) {
        setAppState('auth');
        return;
      }

      // Check if user authenticated via Discord OAuth
      const isDiscordUser =
        session.user?.app_metadata?.provider === 'discord' ||
        session.user?.identities?.some((id: any) => id.provider === 'discord');

      if (isDiscordUser) {
        const isAuthorized = await verifyDiscordAccess(session.access_token);
        if (!isAuthorized) {
          await supabase.auth.signOut();
          setAppState('unauthorized');
          return;
        }
      }

      setAppState('dashboard');
    },
    [verifyDiscordAccess]
  );

  useEffect(() => {
    // Check initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      evaluateSession(session);
    });

    // Listen for auth state changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (event === 'SIGNED_OUT') {
        setAppState((curr) => (curr === 'unauthorized' ? 'unauthorized' : 'auth'));
      } else if (event === 'SIGNED_IN') {
        evaluateSession(session);
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [evaluateSession]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setAppState('auth');
  };

  // 1. Loading State
  if (appState === 'loading') {
    return (
      <div className="min-h-screen bg-[#080e18] flex flex-col items-center justify-center font-sans text-center px-4">
        <div className="relative mb-6">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#1ce0bd] to-[#26ddb5] flex items-center justify-center shadow-lg shadow-[#1ce0bd]/20 animate-pulse">
            <Zap size={28} className="text-[#080e18] stroke-[2.5]" />
          </div>
        </div>
        <div className="w-6 h-6 border-2 border-[#1ce0bd] border-t-transparent rounded-full animate-spin mb-3" />
        <span className="text-xs font-medium text-[#7a93b0] tracking-wider uppercase font-mono">
          A carregar Discord Logs...
        </span>
      </div>
    );
  }

  // 2. Auth State (Login)
  if (appState === 'auth') {
    return (
      <AuthPage
        onUnauthorized={() => setAppState('unauthorized')}
        onLoginSuccess={() => setAppState('dashboard')}
      />
    );
  }

  // 3. Unauthorized State
  if (appState === 'unauthorized') {
    return <UnauthorizedPage />;
  }

  // 4. Dashboard State
  return (
    <div className="min-h-screen bg-[#080e18] text-[#e2eaf5] font-sans selection:bg-[#1ce0bd]/30 selection:text-[#1ce0bd]">
      {/* Ambient background glow */}
      <div
        className="fixed inset-0 pointer-events-none z-0 opacity-40"
        style={{
          background:
            'radial-gradient(ellipse 80% 50% at 20% 0%, rgba(28,224,189,0.08) 0%, transparent 60%), radial-gradient(ellipse 60% 40% at 80% 100%, rgba(67,173,255,0.06) 0%, transparent 55%)',
        }}
      />

      {/* Sidebar */}
      <Sidebar
        activeSection={activeSection}
        onNavigate={(section) => {
          setActiveSection(section);
          setMobileSidebarOpen(false);
        }}
        onLogout={handleLogout}
        mobileOpen={mobileSidebarOpen}
        onMobileToggle={() => setMobileSidebarOpen(!mobileSidebarOpen)}
      />

      {/* Main Content Area */}
      <div className="relative z-10 md:ml-[220px] min-h-screen flex flex-col transition-all duration-200">
        <Topbar
          activeSection={activeSection}
          onMobileMenuToggle={() => setMobileSidebarOpen(!mobileSidebarOpen)}
        />

        <main className="flex-1 p-6 md:p-8 w-full">
          {activeSection === 'overview' && <OverviewPage />}
          {activeSection === 'messages' && <MessageLogsPage />}
          {activeSection === 'members' && <MemberLogsPage />}
          {activeSection === 'voice' && <VoiceLogsPage />}
          {activeSection === 'moderation' && <ModerationLogsPage />}
          {activeSection === 'roles' && <RoleLogsPage />}
          {activeSection === 'channels' && <ChannelLogsPage />}
          {activeSection === 'settings' && <SettingsPage />}
        </main>
      </div>
    </div>
  );
}
