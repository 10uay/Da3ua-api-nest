import { BadRequestException, Injectable } from '@nestjs/common';
import { I18nService } from 'nestjs-i18n';
import { ObjectLiteral, Repository } from 'typeorm';

@Injectable()
export class FieldValidatorService {
  constructor(private readonly i18n: I18nService) { }

  async checkDuplicate<T extends ObjectLiteral>(
    repo: Repository<T>,
    field: keyof T,
    value: string,
    messageKey: string,
    lang: string,
  ): Promise<void> {
    const exists = await repo.findOne({ where: { [field]: value } as any });
    if (exists) {
      const msg = this.i18n.translate(messageKey, { lang });
      throw new BadRequestException(msg);
    }
  }
}
