// src/common/services/token.service.ts
import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class TokenService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) { }

  async generateToken(payload: {
    userId: string;
    email: string;
  }): Promise<string> {
    const secret = this.configService.get<string>('JWT_SECRET');
    if (!secret) throw new Error('JWT_SECRET not defined');
    return this.jwtService.signAsync(payload, {
      secret,
      expiresIn: '7d',
    });
  }
}
