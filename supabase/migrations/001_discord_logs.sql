-- ==============================================================================
-- DISCORD LOGS — SERVER MONITOR
-- Database Schema Migration
-- ==============================================================================

-- Enable UUID extension if not enabled
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ------------------------------------------------------------------------------
-- 1. TABELA: discord_log_events
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.discord_log_events (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    source TEXT NOT NULL DEFAULT 'discord',
    category TEXT NOT NULL CHECK (category IN ('messages', 'members', 'voice', 'moderation', 'roles', 'channels')),
    event_type TEXT NOT NULL,
    guild_id TEXT,
    channel_id TEXT,
    channel_name TEXT,
    message_id TEXT,
    user_id TEXT,
    user_name TEXT,
    user_avatar_url TEXT,
    actor_id TEXT,
    actor_name TEXT,
    occurred_at TIMESTAMPTZ NOT NULL,
    payload JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- Ativar Row Level Security (RLS)
ALTER TABLE public.discord_log_events ENABLE ROW LEVEL SECURITY;

-- Políticas de RLS para discord_log_events
-- Leitura pública para anon e authenticated
CREATE POLICY "Permitir leitura para anon e authenticated" 
    ON public.discord_log_events 
    FOR SELECT 
    TO anon, authenticated 
    USING (true);

-- Escrita restrita ao service_role (bot discord / backend)
CREATE POLICY "Permitir inserção apenas para service_role" 
    ON public.discord_log_events 
    FOR INSERT 
    TO service_role 
    WITH CHECK (true);

CREATE POLICY "Permitir atualização apenas para service_role" 
    ON public.discord_log_events 
    FOR UPDATE 
    TO service_role 
    USING (true) 
    WITH CHECK (true);

CREATE POLICY "Permitir remoção apenas para service_role" 
    ON public.discord_log_events 
    FOR DELETE 
    TO service_role 
    USING (true);

-- Índices de performance
CREATE INDEX IF NOT EXISTS idx_discord_logs_cat_occurred 
    ON public.discord_log_events (category, occurred_at DESC);

CREATE INDEX IF NOT EXISTS idx_discord_logs_source_occurred 
    ON public.discord_log_events (source, occurred_at DESC);

CREATE INDEX IF NOT EXISTS idx_discord_logs_user_id 
    ON public.discord_log_events (user_id);

CREATE INDEX IF NOT EXISTS idx_discord_logs_channel_id 
    ON public.discord_log_events (channel_id);

CREATE INDEX IF NOT EXISTS idx_discord_logs_message_id 
    ON public.discord_log_events (message_id);

CREATE INDEX IF NOT EXISTS idx_discord_logs_event_type 
    ON public.discord_log_events (event_type);

-- ------------------------------------------------------------------------------
-- 2. TABELA: discord_log_access_events
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.discord_log_access_events (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    action TEXT NOT NULL CHECK (action IN ('view', 'export')),
    event_id UUID REFERENCES public.discord_log_events(id) ON DELETE SET NULL,
    actor_name TEXT,
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- Ativar RLS
ALTER TABLE public.discord_log_access_events ENABLE ROW LEVEL SECURITY;

-- Políticas de RLS para discord_log_access_events
CREATE POLICY "Permitir leitura de acessos para anon e authenticated" 
    ON public.discord_log_access_events 
    FOR SELECT 
    TO anon, authenticated 
    USING (true);

CREATE POLICY "Permitir escrita de acessos apenas para service_role" 
    ON public.discord_log_access_events 
    FOR ALL 
    TO service_role 
    USING (true) 
    WITH CHECK (true);

-- ------------------------------------------------------------------------------
-- 3. TABELA: authorized_discord_accounts (Allow-list)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.authorized_discord_accounts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    discord_user_id TEXT UNIQUE NOT NULL,
    display_name TEXT,
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- Ativar RLS
ALTER TABLE public.authorized_discord_accounts ENABLE ROW LEVEL SECURITY;

-- Sem grants para anon ou authenticated (privacidade total da allowlist)
-- Apenas service_role pode consultar/gerir
CREATE POLICY "Acesso restrito total ao service_role" 
    ON public.authorized_discord_accounts 
    FOR ALL 
    TO service_role 
    USING (true) 
    WITH CHECK (true);

-- Índice parcial em utilizadores autorizados ativos
CREATE INDEX IF NOT EXISTS idx_authorized_discord_active 
    ON public.authorized_discord_accounts (discord_user_id) 
    WHERE is_active = true;

-- Habilitar Realtime para a tabela discord_log_events
ALTER PUBLICATION supabase_realtime ADD TABLE public.discord_log_events;
