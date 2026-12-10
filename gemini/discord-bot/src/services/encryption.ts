import crypto from 'crypto';
import { config } from '../config/env';

/**
 * Serviço de Encriptação usando AES-256-GCM (Nativo Node.js crypto).
 * Oferece confidencialidade e integridade garantida por tag de autenticação.
 */
export interface EncryptedData {
  encrypted: true;
  algorithm: 'aes-256-gcm';
  iv: string;   // Hex
  data: string; // Hex
  tag: string;  // Hex
}

export class EncryptionService {
  private key: Buffer | null = null;

  constructor() {
    this.initKey();
  }

  /**
   * Inicializa e valida a chave de 256 bits (32 bytes).
   * Se o utilizador fornecer uma string arbitrária, deriva uma chave segura de 32 bytes via SHA-256.
   */
  private initKey(): void {
    const rawKey = config.security.encryptionKey;
    if (!rawKey) {
      return;
    }

    try {
      if (rawKey.length === 64 && /^[0-9a-fA-F]+$/.test(rawKey)) {
        // Hexadecimal de 32 bytes
        this.key = Buffer.from(rawKey, 'hex');
      } else if (rawKey.length === 44 && rawKey.endsWith('=')) {
        // Base64 de 32 bytes
        this.key = Buffer.from(rawKey, 'base64');
      } else {
        // Passphrase arbitrária: gera hash de 256 bits consistente
        this.key = crypto.createHash('sha256').update(rawKey).digest();
      }
    } catch (err) {
      console.error('[Encryption] Erro ao inicializar a chave de encriptação:', err);
      this.key = null;
    }
  }

  /**
   * Verifica se a encriptação está ativa e configurada
   */
  public isEnabled(): boolean {
    return this.key !== null;
  }

  /**
   * Encripta uma string usando AES-256-GCM
   */
  public encrypt(plainText: string): EncryptedData | string {
    if (!this.key || !plainText) {
      return plainText;
    }

    try {
      // Vetor de inicialização de 12 bytes recomendado para GCM
      const iv = crypto.randomBytes(12);
      const cipher = crypto.createCipheriv('aes-256-gcm', this.key, iv);

      let encrypted = cipher.update(plainText, 'utf8', 'hex');
      encrypted += cipher.final('hex');

      const tag = cipher.getAuthTag().toString('hex');

      return {
        encrypted: true,
        algorithm: 'aes-256-gcm',
        iv: iv.toString('hex'),
        data: encrypted,
        tag: tag,
      };
    } catch (err) {
      console.error('[Encryption] Erro ao encriptar texto:', err);
      return plainText;
    }
  }

  /**
   * Desencripta um objeto EncryptedData ou string encriptada
   */
  public decrypt(encryptedObj: EncryptedData | any): string {
    if (!this.key || !encryptedObj) return typeof encryptedObj === 'string' ? encryptedObj : JSON.stringify(encryptedObj);

    if (
      typeof encryptedObj === 'object' &&
      encryptedObj.encrypted === true &&
      encryptedObj.iv &&
      encryptedObj.data &&
      encryptedObj.tag
    ) {
      try {
        const iv = Buffer.from(encryptedObj.iv, 'hex');
        const tag = Buffer.from(encryptedObj.tag, 'hex');
        const decipher = crypto.createDecipheriv('aes-256-gcm', this.key, iv);
        decipher.setAuthTag(tag);

        let decrypted = decipher.update(encryptedObj.data, 'hex', 'utf8');
        decrypted += decipher.final('utf8');
        return decrypted;
      } catch (err: any) {
        console.error('[Encryption] Falha ao desencriptar dados (chave incorreta ou integridade violada):', err.message);
        return '[Conteúdo Encriptado - Não foi possível desencriptar]';
      }
    }

    return typeof encryptedObj === 'string' ? encryptedObj : JSON.stringify(encryptedObj);
  }

  /**
   * Processa o payload de logs, encriptando apenas campos sensíveis (mensagens, motivos confidenciais, IPs)
   * mantendo a integridade da estrutura JSONB exigida pelo Supabase e pelo dashboard.
   */
  public sanitizeAndEncryptPayload(payload: Record<string, any>): Record<string, any> {
    if (!this.isEnabled() || !payload) {
      return payload;
    }

    const processed = { ...payload };
    const sensitiveKeys = ['content', 'before', 'after', 'raw_message', 'sensitive_data'];

    for (const key of sensitiveKeys) {
      if (typeof processed[key] === 'string' && processed[key].length > 0) {
        processed[key] = this.encrypt(processed[key]);
      }
    }

    return processed;
  }
}

export const encryptionService = new EncryptionService();
