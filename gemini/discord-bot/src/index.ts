import {
  Client,
  GatewayIntentBits,
  Events,
  Interaction,
  Message,
  ActivityType,
} from 'discord.js';
import { config, validateEnv } from './config/env';
import { commands } from './commands';
import { registerEvents } from './events';
import { logQueue } from './services/logQueue';

validateEnv();

// Instanciação estrita dos Intents necessários descritos na arquitetura
const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers, // Privileged: requer ativação no Discord Developer Portal
    GatewayIntentBits.GuildModeration,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent, // Privileged: para capturar conteúdo de mensagens apagadas/editadas
    GatewayIntentBits.GuildVoiceStates,
  ],
});

// Registo de todos os eventos organizados por categoria
registerEvents(client);

// Manipulador de Slash Commands
client.on(Events.InteractionCreate, async (interaction: Interaction) => {
  if (!interaction.isChatInputCommand()) return;

  const command = commands.get(interaction.commandName);
  if (!command) {
    console.warn(`[Commands] Comando desconhecido recebido: ${interaction.commandName}`);
    return;
  }

  try {
    await command.executeSlash(interaction);
  } catch (error: any) {
    console.error(`[Commands] Erro ao executar slash command '${interaction.commandName}':`, error);
    const replyContent = {
      content: '❌ Ocorreu um erro interno ao executar este comando.',
      ephemeral: true,
    };

    if (interaction.replied || interaction.deferred) {
      await interaction.followUp(replyContent).catch(() => null);
    } else {
      await interaction.reply(replyContent).catch(() => null);
    }
  }
});

// Manipulador de Comandos de Prefixo legado (ex: !ban, !serverinfo)
client.on(Events.MessageCreate, async (message: Message) => {
  if (message.author.bot || !message.guild) return;

  const prefix = config.discord.prefix;
  if (!message.content.startsWith(prefix)) return;

  const args = message.content.slice(prefix.length).trim().split(/ +/);
  const commandName = args.shift()?.toLowerCase();

  if (!commandName) return;

  const command = commands.get(commandName);
  if (!command) return;

  try {
    await command.executePrefix(message, args);
  } catch (error: any) {
    console.error(`[Commands] Erro ao executar prefix command '${commandName}':`, error);
    await message.reply('❌ Ocorreu um erro interno ao processar este comando.').catch(() => null);
  }
});

// Evento Ready
client.once(Events.ClientReady, (readyClient) => {
  console.log('====================================================');
  console.log(`🤖 Bot iniciado com sucesso como: ${readyClient.user.tag}`);
  console.log(`📊 Servidores conectados: ${readyClient.guilds.cache.size}`);
  console.log(`📡 Sistema de Logging com Supabase ativo`);
  console.log('====================================================');

  readyClient.user.setActivity({
    name: 'logs do servidor 🛡️',
    type: ActivityType.Watching,
  });
});

// Tratamento global de erros para evitar paradas inesperadas do processo
process.on('unhandledRejection', (reason, promise) => {
  console.error('[Process] Unhandled Rejection:', reason);
});

process.on('uncaughtException', (error) => {
  console.error('[Process] Uncaught Exception:', error);
});

// Graceful shutdown
async function handleShutdown(signal: string) {
  console.log(`\n[Process] Recebido sinal ${signal}. Despejando fila de logs pendentes...`);
  try {
    await logQueue.shutdown();
  } catch (err) {
    console.error('[Process] Erro durante o flush final de logs:', err);
  } finally {
    client.destroy();
    process.exit(0);
  }
}

process.on('SIGINT', () => handleShutdown('SIGINT'));
process.on('SIGTERM', () => handleShutdown('SIGTERM'));

// Conectar ao Discord
if (config.discord.token) {
  client.login(config.discord.token).catch((err) => {
    console.error('[Discord] Falha ao efetuar login com o token fornecido:', err.message);
  });
} else {
  console.error('[Discord] DISCORD_TOKEN não definido no .env. Configure o ficheiro para iniciar o bot.');
}
