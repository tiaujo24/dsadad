import { Events, GuildBasedChannel } from 'discord.js';
import { antiWebhookService } from '../../services/security';

export default {
  name: Events.WebhooksUpdate,
  async execute(channel: GuildBasedChannel) {
    if (!channel.guild) return;
    await antiWebhookService.handleWebhookUpdate(channel.guild);
  },
};
