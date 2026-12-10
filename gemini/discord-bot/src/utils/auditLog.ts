import { Guild, AuditLogEvent, GuildAuditLogsEntry } from 'discord.js';

interface AuditLogResult {
  actorId: string | null;
  actorName: string | null;
  reason: string | null;
  extra?: any;
}

/**
 * Procura de forma segura uma entrada recente no Audit Log do servidor.
 * Retorna os dados do moderador/executor se encontrados nos últimos 7 segundos.
 */
export async function findRecentAuditLog(
  guild: Guild,
  type: AuditLogEvent,
  targetId?: string,
  delayMs: number = 800
): Promise<AuditLogResult> {
  if (delayMs > 0) {
    await new Promise((resolve) => setTimeout(resolve, delayMs));
  }

  try {
    const auditLogs = await guild.fetchAuditLogs({
      limit: 3,
      type: type as any,
    });

    const now = Date.now();
    const entry: GuildAuditLogsEntry | undefined = auditLogs.entries.find((log) => {
      const isTarget = targetId ? log.targetId === targetId : true;
      const isRecent = now - log.createdTimestamp < 8000;
      return isTarget && isRecent;
    });

    if (entry && entry.executor) {
      return {
        actorId: entry.executor.id,
        actorName: entry.executor.tag || entry.executor.username,
        reason: entry.reason || null,
        extra: entry.extra,
      };
    }
  } catch (error) {
    // Permissão VIEW_AUDIT_LOG ausente ou falha na API do Discord
  }

  return {
    actorId: null,
    actorName: null,
    reason: null,
  };
}
