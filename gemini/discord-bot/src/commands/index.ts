import { Collection } from 'discord.js';
import { Command } from '../types/command';
import { banCommand } from './moderation/ban';
import { unbanCommand } from './moderation/unban';
import { kickCommand } from './moderation/kick';
import { timeoutCommand } from './moderation/timeout';
import { untimeoutCommand } from './moderation/untimeout';
import { limparCommand } from './moderation/limpar';
import { userinfoCommand } from './general/userinfo';
import { serverinfoCommand } from './general/serverinfo';
import { diagnosticoCommand } from './general/diagnostico';

export const commands = new Collection<string, Command>();

const commandList: Command[] = [
  banCommand,
  unbanCommand,
  kickCommand,
  timeoutCommand,
  untimeoutCommand,
  limparCommand,
  userinfoCommand,
  serverinfoCommand,
  diagnosticoCommand,
];

for (const cmd of commandList) {
  commands.set(cmd.data.name, cmd);
}
