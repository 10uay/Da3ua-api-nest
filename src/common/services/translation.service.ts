import { Injectable } from '@nestjs/common';
import { I18nService } from 'nestjs-i18n';

@Injectable()
export class TranslationService {
  constructor(private readonly i18n: I18nService) { }

  async translate(key: string, lang: string): Promise<string> {
    const result = await this.i18n.translate<string>(key, { lang });
    if (typeof result !== 'string') {
      throw new Error(`Invalid translation for key: "${key}"`);
    }
    return result;
  }
}
