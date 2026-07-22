import { Injectable } from '@nestjs/common';
import * as crypto from 'crypto';

@Injectable()
export class EncryptionService {
  private readonly algorithm = 'aes-256-gcm';

  private get secretKey(): Buffer {
    const rawSecret = process.env.ENCRYPTION_SECRET || 'sevasaarthi-secret-encryption-key-2026';
    return crypto.createHash('sha256').update(rawSecret).digest();
  }

  /**
   * Encrypts a plain text password using AES-256-GCM.
   * Returns a string formatted as "iv:authTag:encryptedHex".
   */
  encryptPassword(plainText: string): string {
    if (!plainText) return '';
    const iv = crypto.randomBytes(12);
    const cipher = crypto.createCipheriv(this.algorithm, this.secretKey, iv);
    
    let encrypted = cipher.update(plainText, 'utf8', 'hex');
    encrypted += cipher.final('hex');
    
    const authTag = cipher.getAuthTag().toString('hex');
    return `${iv.toString('hex')}:${authTag}:${encrypted}`;
  }

  /**
   * Decrypts an "iv:authTag:encryptedHex" string back to plain text.
   */
  decryptPassword(cipherText: string): string {
    if (!cipherText || !cipherText.includes(':')) return '';
    try {
      const [ivHex, authTagHex, encryptedHex] = cipherText.split(':');
      const iv = Buffer.from(ivHex, 'hex');
      const authTag = Buffer.from(authTagHex, 'hex');
      
      const decipher = crypto.createDecipheriv(this.algorithm, this.secretKey, iv);
      decipher.setAuthTag(authTag);
      
      let decrypted = decipher.update(encryptedHex, 'hex', 'utf8');
      decrypted += decipher.final('utf8');
      return decrypted;
    } catch (err) {
      console.error('[EncryptionService] Decryption failed:', err);
      return '';
    }
  }
}
