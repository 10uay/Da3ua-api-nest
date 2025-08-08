import { Injectable } from '@nestjs/common';
import * as crypto from 'crypto';
import { Card } from './card.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

@Injectable()
export class CardService {
  private readonly ENCRYPTION_KEY: Buffer;

  constructor(
    @InjectRepository(Card)
    private readonly cardRepository: Repository<Card>,
  ) {
    const key = process.env.CARD_ENCRYPTION_KEY;
    if (!key || key.length !== 64) {
      throw new Error('CARD_ENCRYPTION_KEY must be a 64-character hex string');
    }
    this.ENCRYPTION_KEY = Buffer.from(key, 'hex');
  }

  encryptToken(token: string): string {
    const iv = crypto.randomBytes(16);
    const cipher = crypto.createCipheriv(
      'aes-256-cbc',
      this.ENCRYPTION_KEY,
      iv,
    );
    let encrypted = cipher.update(token, 'utf8', 'hex');
    encrypted += cipher.final('hex');
    return `${iv.toString('hex')}:${encrypted}`;
  }

  decryptToken(encryptedToken: string): string {
    const [ivHex, encrypted] = encryptedToken.split(':');
    const iv = Buffer.from(ivHex, 'hex');
    const decipher = crypto.createDecipheriv(
      'aes-256-cbc',
      this.ENCRYPTION_KEY,
      iv,
    );
    let decrypted = decipher.update(encrypted, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    return decrypted;
  }
}
