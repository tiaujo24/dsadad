import { getSupabase } from './supabase';
import { DiscordLogEventInsert } from '../types/database';
import { encryptionService } from './encryption';

class LogQueueService {
  private queue: DiscordLogEventInsert[] = [];
  private isProcessing = false;
  private readonly FLUSH_INTERVAL_MS = 1500;
  private readonly MAX_BATCH_SIZE = 50;
  private readonly MAX_QUEUE_LIMIT = 5000;
  private timer: NodeJS.Timeout | null = null;

  constructor() {
    this.startTimer();
  }

  private startTimer(): void {
    if (this.timer) clearInterval(this.timer);
    this.timer = setInterval(() => {
      this.flush().catch((err) => {
        console.error('[LogQueue] Erro inesperado durante flush:', err);
      });
    }, this.FLUSH_INTERVAL_MS);
  }

  /**
   * Enfileira um novo evento para persistência assíncrona.
   */
  public enqueue(event: DiscordLogEventInsert): void {
    if (this.queue.length >= this.MAX_QUEUE_LIMIT) {
      console.warn('[LogQueue] Capacidade máxima da fila atingida. Descartando o log mais antigo.');
      this.queue.shift();
    }

    // Processa encriptação de campos sensíveis se ativa
    const rawPayload = event.payload || {};
    const sanitizedPayload = encryptionService.sanitizeAndEncryptPayload(rawPayload);

    const item: DiscordLogEventInsert = {
      source: 'discord',
      ...event,
      payload: sanitizedPayload,
      occurred_at: event.occurred_at || new Date().toISOString(),
    };

    this.queue.push(item);

    // Se atingir o tamanho de batch, faz flush imediato
    if (this.queue.length >= this.MAX_BATCH_SIZE && !this.isProcessing) {
      this.flush().catch((err) => {
        console.error('[LogQueue] Erro ao tentar flush imediato:', err);
      });
    }
  }

  /**
   * Despeja os itens pendentes na base de dados Supabase
   */
  public async flush(): Promise<void> {
    if (this.isProcessing || this.queue.length === 0) return;

    this.isProcessing = true;
    const batch = this.queue.splice(0, this.MAX_BATCH_SIZE);

    try {
      const supabase = getSupabase();
      const { error } = await supabase.from('discord_log_events').insert(batch);

      if (error) {
        console.error(`[LogQueue] Erro ao gravar lote de ${batch.length} logs no Supabase:`, error.message);
        // Recoloca na fila para retry
        this.queue.unshift(...batch);
      } else {
        // Sucesso
      }
    } catch (err: any) {
      console.error(`[LogQueue] Exceção de rede ou serviço (${err.message}). Lote mantido para retentativa.`);
      this.queue.unshift(...batch);
    } finally {
      this.isProcessing = false;
    }
  }

  /**
   * Força a limpeza e gravação de todos os logs (ex: durante encerramento da app)
   */
  public async shutdown(): Promise<void> {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
    while (this.queue.length > 0) {
      await this.flush();
    }
  }
}

export const logQueue = new LogQueueService();
