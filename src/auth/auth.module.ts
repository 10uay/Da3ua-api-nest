import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from 'src/common/entities/user.entity';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { FieldValidatorService } from 'src/common/services/field-validator.service';
import { TokenService } from 'src/common/services/token.service';
import { JwtModule } from '@nestjs/jwt';
import { MailService } from 'src/mail/mail.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([User]),
    JwtModule.register({
      secret: process.env.JWT_SECRET,
      signOptions: { expiresIn: '7d' },
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService, MailService, FieldValidatorService, TokenService],
})
export class AuthModule { }
