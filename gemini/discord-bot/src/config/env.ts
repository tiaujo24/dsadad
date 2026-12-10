import dotenv from 'dotenv';
import path from 'path';

// Carrega o ficheiro .env a partir da raiz do discord-bot
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

export const config = {
  discord: {
    token: process.env.DISCORD_TOKEN || '',
    clientId: process.env.CLIENT_ID || '',
    guildId: process.env.GUILD_ID || '',
    prefix: process.env.COMMAND_PREFIX || '!',
  },
  supabase: {
    url: process.env.SUPABASE_URL || '',
    serviceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY || '',
  },
  logging: {
    logMessageCreate: process.env.LOG_MESSAGE_CREATE === 'true',
  },
  security: {
    enabled: process.env.SECURITY_ENABLED !== 'false',
    encryptionKey: process.env.ENCRYPTION_KEY || '',
    honeypotChannelId: process.env.HONEYPOT_CHANNEL_ID || '',
    quarantineRoleId: process.env.QUARANTINE_ROLE_ID || '',
    staffRoleIds: (process.env.STAFF_ROLE_IDS || '').split(',').map((id) => id.trim()).filter(Boolean),
  },
};

export function validateEnv(): void {
  const missing: string[] = [];

  if (!config.discord.token) missing.push('DISCORD_TOKEN');
  if (!config.supabase.url) missing.push('SUPABASE_URL');
  if (!config.supabase.serviceRoleKey) missing.push('SUPABASE_SERVICE_ROLE_KEY');

  if (missing.length > 0) {
    console.warn(`[Config] AVISO: As seguintes variáveis de ambiente não foram encontradas no .env: ${missing.join(', ')}`);
    console.warn('[Config] Por favor, configure o ficheiro .env com as credenciais necessárias.');
  }

  if (config.security.encryptionKey) {
    console.log('[Config] 🔒 Encriptação AES-256-GCM ativada para payloads sensíveis.');
  } else {
    console.log('[Config] ℹ️ ENCRYPTION_KEY não definida. Dados de payload serão registados em texto claro.');
  }
}
