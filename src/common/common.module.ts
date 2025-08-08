import { Global, Module } from '@nestjs/common';
import { TranslationService } from './services/translation.service';
import { MailService } from 'src/mail/mail.service';
import { JwtService } from '@nestjs/jwt';

@Global()
@Module({
  controllers: [],
  providers: [TranslationService, JwtService, MailService],
  exports: [
    TranslationService,
    JwtService,
    MailService,
  ],
})
export class CommonModule { }
