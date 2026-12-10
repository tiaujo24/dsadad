import React, { useState } from 'react';
import { Eye, EyeOff, LogIn, Shield, CheckCircle2, MessageCircle } from 'lucide-react';
import { supabase } from '@/lib/supabase';

interface AuthPageProps {
  onUnauthorized: () => void;
  onLoginSuccess: (user?: { name: string; role: string }) => void;
}

export default function AuthPage({ onUnauthorized, onLoginSuccess }: AuthPageProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    // 1. Verificação de credenciais de Administrador Local / Demo
    const cleanUsername = email.trim().toLowerCase();
    const cleanPassword = password.trim();

    if (
      (cleanUsername === 'admin' && cleanPassword === 'admin') ||
      (cleanUsername === 'admin@ecosurbanos.pt' && cleanPassword === 'admin123') ||
      (cleanUsername === 'admin' && cleanPassword === 'admin123')
    ) {
      setTimeout(() => {
        setLoading(false);
        onLoginSuccess({ name: 'Administrador', role: 'admin' });
      }, 400);
      return;
    }

    // 2. Se não for conta local, tenta autenticar através do Supabase
    try {
      const emailToUse = email.includes('@') ? email : `${email}@ecosurbanos.local`;
      const { error: err } = await supabase.auth.signInWithPassword({
        email: emailToUse,
        password,
      });

      if (err) {
        // Se a base de dados ainda não tiver este utilizador criado
        setError(
          err.message === 'Invalid login credentials'
            ? 'Credenciais inválidas. Dica: podes usar utilizador "admin" e password "admin" para aceder imediatamente.'
            : err.message
        );
        setLoading(false);
      } else {
        onLoginSuccess();
      }
    } catch {
      // Caso o backend Supabase não esteja acessível localmente
      setError('Erro de ligação. Podes entrar com username "admin" e password "admin".');
      setLoading(false);
    }
  }

  async function handleDiscordLogin() {
    setLoading(true);
    setError(null);
    const { error: err } = await supabase.auth.signInWithOAuth({
      provider: 'discord',
      options: { redirectTo: window.location.origin },
    });
    if (err) {
      setError(err.message);
      setLoading(false);
    }
  }

  return (
    <div style={{ minHeight: '100vh', background: '#0a0a0f', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontFamily: '"DM Sans", sans-serif' }}>
      {/* Logo */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 28 }}>
        <div style={{ width: 32, height: 32, background: 'linear-gradient(135deg, #1ce0bd, #26ddb5)', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: '"Space Grotesk", sans-serif', fontWeight: 700, fontSize: 14, color: '#080e18' }}>tx</div>
        <span style={{ fontFamily: '"Space Grotesk", sans-serif', fontWeight: 700, fontSize: 22, color: '#e2eaf5', letterSpacing: '-0.02em' }}>Admin</span>
      </div>

      {/* Card */}
      <div style={{ background: '#111118', border: '1px solid #2a2a3a', borderRadius: 12, width: '100%', maxWidth: 360, overflow: 'hidden', boxShadow: '0 20px 60px rgba(0,0,0,0.6)' }}>
        {/* Server header */}
        <div style={{ padding: '14px 20px', borderBottom: '1px solid #2a2a3a', display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 32, height: 32, borderRadius: 8, background: 'linear-gradient(135deg, #6e3cbf, #9b59b6)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: '"Space Grotesk", sans-serif', fontWeight: 700, fontSize: 12, color: '#fff' }}>EU</div>
          <div>
            <div style={{ fontSize: 13, fontWeight: 600, color: '#e2eaf5' }}>Ecos Urbanos</div>
            <div style={{ fontSize: 11, color: '#5a6a80' }}>Login to continue</div>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleLogin} style={{ padding: '20px' }}>
          {error && (
            <div style={{ padding: '8px 12px', background: 'rgba(255,89,102,0.1)', border: '1px solid rgba(255,89,102,0.3)', borderRadius: 6, marginBottom: 14, fontSize: 12, color: '#ff5966' }}>
              {error}
            </div>
          )}

          <div style={{ marginBottom: 12 }}>
            <label style={{ fontSize: 11, fontWeight: 600, color: '#7a93b0', display: 'flex', alignItems: 'center', gap: 5, marginBottom: 5, letterSpacing: '0.05em' }}>
              <Shield size={12} /> Username
            </label>
            <input
              type="text"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin"
              className="input-dark"
              style={{ width: '100%', fontSize: 12 }}
              required
            />
          </div>

          <div style={{ marginBottom: 16 }}>
            <label style={{ fontSize: 11, fontWeight: 600, color: '#7a93b0', display: 'flex', alignItems: 'center', gap: 5, marginBottom: 5, letterSpacing: '0.05em' }}>
              <Shield size={12} /> Password
            </label>
            <div style={{ position: 'relative' }}>
              <input type={showPassword ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="password" className="input-dark" style={{ width: '100%', fontSize: 12, paddingRight: 36 }} required />
              <button type="button" onClick={() => setShowPassword(!showPassword)} style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: '#5a6a80', cursor: 'pointer', padding: 2 }}>
                {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
              </button>
            </div>
          </div>

          <button type="submit" disabled={loading} style={{ width: '100%', padding: '9px', background: '#111118', border: '1px solid #3a3a4a', borderRadius: 6, color: '#e2eaf5', fontFamily: '"DM Sans", sans-serif', fontSize: 12, fontWeight: 600, cursor: loading ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7, marginBottom: 8 }}>
            <LogIn size={14} /> {loading ? 'A entrar...' : 'Login'}
          </button>

          <button type="button" onClick={handleDiscordLogin} disabled={loading} style={{ width: '100%', padding: '9px', background: 'transparent', border: '1px solid #c0392b', borderRadius: 6, color: '#e74c3c', fontFamily: '"DM Sans", sans-serif', fontSize: 12, fontWeight: 600, cursor: loading ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7 }}>
            <LogIn size={14} /> Login with Cfx.re
          </button>
        </form>

        {/* Footer */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', borderTop: '1px solid #2a2a3a' }}>
          <div style={{ padding: '8px 14px', background: 'rgba(28,224,189,0.08)', display: 'flex', alignItems: 'center', gap: 6, borderRight: '1px solid #2a2a3a' }}>
            <CheckCircle2 size={11} color="#1ce0bd" />
            <span style={{ fontSize: 10, color: '#1ce0bd', fontWeight: 600, letterSpacing: '0.03em' }}>CONNECTED · AUTHORIZED HOSTS: 1</span>
          </div>
          <button type="button" style={{ padding: '8px 14px', background: 'rgba(133,95,255,0.1)', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
            <MessageCircle size={11} color="#855fff" />
            <span style={{ fontSize: 10, color: '#855fff', fontWeight: 600 }}>Join our official Discord Server</span>
          </button>
        </div>

        <div style={{ padding: '6px 20px', textAlign: 'center', borderTop: '1px solid #1a1a28' }}>
          <span style={{ fontSize: 10, color: '#3a4a60' }}>tx v8.0 | by ECOS/URBANOS</span>
        </div>
      </div>
    </div>
  );
}
