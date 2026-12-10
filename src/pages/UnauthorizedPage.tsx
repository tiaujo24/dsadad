import React from 'react';
import { ShieldX, ArrowLeft } from 'lucide-react';
import { supabase } from '@/lib/supabase';

export default function UnauthorizedPage() {
  async function handleBack() {
    await supabase.auth.signOut();
  }

  return (
    <div style={{ minHeight: '100vh', background: '#0a0a0f', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontFamily: '"DM Sans", sans-serif' }}>
      <div style={{ background: '#111118', border: '1px solid #2a2a3a', borderRadius: 12, padding: 40, maxWidth: 400, textAlign: 'center', boxShadow: '0 20px 60px rgba(0,0,0,0.6)' }}>
        <div style={{ width: 56, height: 56, background: 'rgba(255,89,102,0.1)', border: '1px solid rgba(255,89,102,0.3)', borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px' }}>
          <ShieldX size={26} color="#ff5966" />
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, justifyContent: 'center', marginBottom: 8 }}>
          <div style={{ width: 24, height: 24, background: 'linear-gradient(135deg, #1ce0bd, #26ddb5)', borderRadius: 5, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: '"Space Grotesk", sans-serif', fontWeight: 700, fontSize: 10, color: '#080e18' }}>tx</div>
          <span style={{ fontFamily: '"Space Grotesk", sans-serif', fontWeight: 700, fontSize: 16, color: '#e2eaf5' }}>Admin</span>
        </div>
        <h2 style={{ fontFamily: '"Space Grotesk", sans-serif', fontSize: 18, fontWeight: 600, color: '#ff5966', marginBottom: 10 }}>Acesso Negado</h2>
        <p style={{ fontSize: 13, color: '#7a93b0', lineHeight: 1.6, marginBottom: 24 }}>
          A tua conta não está associada aos logs do Discord.<br />
          Contacta um administrador para obteres acesso.
        </p>
        <button onClick={handleBack} style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '9px 18px', background: 'rgba(28, 224, 189, 0.1)', border: '1px solid rgba(28, 224, 189, 0.3)', borderRadius: 8, color: '#1ce0bd', fontFamily: '"DM Sans", sans-serif', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>
          <ArrowLeft size={14} /> Voltar ao login
        </button>
      </div>
    </div>
  );
}
