import { REST, Routes } from 'discord.js';
import { config, validateEnv } from './config/env';
import { commands } from './commands';

validateEnv();

if (!config.discord.token || !config.discord.clientId) {
  console.error('[Deploy] DISCORD_TOKEN e CLIENT_ID são obrigatórios para registrar comandos Slash.');
  process.exit(1);
}

const rest = new REST({ version: '10' }).setToken(config.discord.token);

const commandData = commands.map((c) => c.data.toJSON());

async function deploy() {
  try {
    console.log(`[Deploy] Iniciando o registro de ${commandData.length} comandos Slash...`);

    if (config.discord.guildId) {
      // Registro imediato na guilda especificada
      console.log(`[Deploy] Registrando comandos no servidor (Guild ID: ${config.discord.guildId})...`);
      await rest.put(
        Routes.applicationGuildCommands(config.discord.clientId, config.discord.guildId),
        { body: commandData }
      );
      console.log('[Deploy] Comandos de guilda registrados com sucesso!');
    } else {
      // Registro global (pode demorar alguns minutos para propagar pelo Discord)
      console.log('[Deploy] Registrando comandos globalmente...');
      await rest.put(Routes.applicationCommands(config.discord.clientId), {
        body: commandData,
      });
      console.log('[Deploy] Comandos globais registrados com sucesso!');
    }
  } catch (error) {
    console.error('[Deploy] Erro ao registrar comandos:', error);
  }
}

deploy();
