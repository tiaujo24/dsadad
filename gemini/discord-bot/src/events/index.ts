import { Client } from 'discord.js';

// Messages
import messageDelete from './messages/messageDelete';
import messageUpdate from './messages/messageUpdate';
import messageCreate from './messages/messageCreate';

// Members
import guildMemberAdd from './members/guildMemberAdd';
import guildMemberRemove from './members/guildMemberRemove';
import guildMemberUpdate from './members/guildMemberUpdate';

// Voice
import voiceStateUpdate from './voice/voiceStateUpdate';

// Moderation
import guildBanAdd from './moderation/guildBanAdd';
import guildBanRemove from './moderation/guildBanRemove';

// Roles
import roleCreate from './roles/roleCreate';
import roleUpdate from './roles/roleUpdate';
import roleDelete from './roles/roleDelete';

// Channels
import channelCreate from './channels/channelCreate';
import channelUpdate from './channels/channelUpdate';
import channelDelete from './channels/channelDelete';
import webhooksUpdate from './channels/webhooksUpdate';

interface BotEvent {
  name: string;
  once?: boolean;
  execute(...args: any[]): Promise<void> | void;
}

const events: BotEvent[] = [
  // Messages
  messageDelete,
  messageUpdate,
  messageCreate,

  // Members
  guildMemberAdd,
  guildMemberRemove,
  guildMemberUpdate,

  // Voice
  voiceStateUpdate,

  // Moderation
  guildBanAdd,
  guildBanRemove,

  // Roles
  roleCreate,
  roleUpdate,
  roleDelete,

  // Channels
  channelCreate,
  channelUpdate,
  channelDelete,
  webhooksUpdate,
];

export function registerEvents(client: Client): void {
  for (const event of events) {
    if (event.once) {
      client.once(event.name, (...args) => {
        try {
          event.execute(...args);
        } catch (err) {
          console.error(`[Event: ${event.name}] Erro na execução:`, err);
        }
      });
    } else {
      client.on(event.name, (...args) => {
        try {
          const result = event.execute(...args);
          if (result instanceof Promise) {
            result.catch((err) => {
              console.error(`[Event: ${event.name}] Erro assíncrono:`, err);
            });
          }
        } catch (err) {
          console.error(`[Event: ${event.name}] Erro na execução:`, err);
        }
      });
    }
  }

  console.log(`[Events] ${events.length} listeners de eventos registados com sucesso.`);
}
