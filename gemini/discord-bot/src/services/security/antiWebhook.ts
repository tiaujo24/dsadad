import { Guild, Webhook, GuildAuditLogsEntry, AuditLogEvent, PermissionsBitField } from 'discord.js';
import { logQueue } from '../logQueue';

export class AntiWebhookService {
  /**
   * Verifica se a criação de um webhook é legítima ou abusiva
   */
  public async handleWebhookUpdate(guild: Guild): Promise<void> {
    try {
      // Procura no audit log quem criou o webhook
      const auditLogs = await guild.fetchAuditLogs({
        type: AuditLogEvent.WebhookCreate,
        limit: 1,
      }).catch(() => null);

      if (!auditLogs || auditLogs.entries.size === 0) return;

      const entry = auditLogs.entries.first();
      if (!entry) return;

      // Se a entrada foi há mais de 10 segundos, ignora
      if (Date.now() - entry.createdTimestamp > 10000) return;

      const creator = entry.executor;
      if (!creator || creator.id === guild.ownerId || creator.id === guild.client.user.id) {
        return;
      }

      const member = await guild.members.fetch(creator.id).catch(() => null);
      const isAuthorizedAdmin = member?.permissions.has(PermissionsBitField.Flags.Administrator);

      // Se o criador não for Administrador do servidor
      if (!isAuthorizedAdmin) {
        console.warn(`[AntiWebhook] 🚨 Webhook não autorizado criado por ${creator.tag} (${creator.id})! Removendo...`);

        // Procura e deleta o webhook recém-criado
        const webhooks = await guild.fetchWebhooks().catch(() => null);
        if (webhooks) {
          for (const [, wh] of webhooks) {
            if (wh.owner?.id === creator.id) {
              await wh.delete('Anti-Webhook: Criação não autorizada por conta sem privilégio de Administrador.').catch(() => null);
            }
          }
        }

        // Regista no log do Supabase
        logQueue.enqueue({
          category: 'moderation',
          event_type: 'security_anti_webhook',
          guild_id: guild.id,
          user_id: creator.id,
          user_name: creator.tag || creator.username,
          user_avatar_url: creator.displayAvatarURL(),
          actor_id: guild.client.user.id,
          actor_name: 'Anti-Webhook System',
          occurred_at: new Date().toISOString(),
          payload: {
            threat: 'unauthorized_webhook_creation',
            webhook_name: entry.target ? (entry.target as any).name : 'desconhecido',
            action_taken: 'webhook_deleted',
          },
        });
      }
    } catch (err: any) {
      console.error('[AntiWebhook] Erro ao analisar webhook:', err.message);
    }
  }
}

export const antiWebhookService = new AntiWebhookService();
