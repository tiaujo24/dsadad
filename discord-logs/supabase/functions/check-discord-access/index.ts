// Deno Edge Function: check-discord-access
import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.0';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

serve(async (req) => {
  // Tratar requisição preflight CORS
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return new Response(
        JSON.stringify({ error: 'Cabeçalho de autorização em falta' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const token = authHeader.replace('Bearer ', '');

    const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? '';
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';

    // Cliente admin para verificação de utilizador e consulta à tabela privada
    const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey);

    // Obter dados do utilizador a partir do JWT
    const { data: { user }, error: userError } = await supabaseAdmin.auth.getUser(token);

    if (userError || !user) {
      return new Response(
        JSON.stringify({ error: 'Token inválido ou utilizador não encontrado' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Extrair ID do Discord a partir das identidades do utilizador
    let discordUserId: string | null = null;

    if (user.identities && user.identities.length > 0) {
      const discordIdentity = user.identities.find(
        (id: { provider: string }) => id.provider === 'discord'
      );

      if (discordIdentity) {
        // Tentar obter o ID nos campos comuns
        const identityData = discordIdentity.identity_data as Record<string, unknown> | undefined;
        discordUserId =
          (identityData?.user_id as string) ||
          (identityData?.id as string) ||
          (identityData?.sub as string) ||
          (identityData?.provider_id as string) ||
          (discordIdentity.id as string) ||
          null;
      }
    }

    // Se não encontrou nas identities, verificar nos metadados
    if (!discordUserId && user.user_metadata) {
      const meta = user.user_metadata as Record<string, unknown>;
      discordUserId =
        (meta.provider_id as string) ||
        (meta.sub as string) ||
        (meta.discord_id as string) ||
        null;
    }

    if (!discordUserId) {
      return new Response(
        JSON.stringify({ authorized: false, reason: 'Identidade Discord não encontrada na conta' }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Consultar tabela de contas autorizadas (onde is_active = true)
    const { data: authorizedAccount, error: dbError } = await supabaseAdmin
      .from('authorized_discord_accounts')
      .select('id, discord_user_id, display_name, is_active')
      .eq('discord_user_id', discordUserId)
      .eq('is_active', true)
      .maybeSingle();

    if (dbError) {
      console.error('Erro na base de dados ao verificar conta autorizada:', dbError);
      return new Response(
        JSON.stringify({ error: 'Erro interno ao consultar base de dados' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const isAuthorized = Boolean(authorizedAccount);

    return new Response(
      JSON.stringify({
        authorized: isAuthorized,
        discord_user_id: discordUserId,
        display_name: authorizedAccount?.display_name ?? null,
      }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (err: any) {
    console.error('Exceção na Edge Function check-discord-access:', err);
    return new Response(
      JSON.stringify({ error: err.message || 'Erro interno no servidor' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
