import { Injectable } from '@nestjs/common';
import { SentMessageInfo } from 'nodemailer';
import { readFileSync } from 'fs';
import { join } from 'path';
import { createTransporter } from './mail.config';
import {
  EmailOptions,
  CertificateType,
} from './mail.types';

@Injectable()
export class MailService {
  private readonly logoUrl = 'https://api.dawoh.com/images/Dawoh.png';
  private readonly fromEmail = process.env.DAWOHS_EMAIL!;

  private loadTemplate(fileName: string): string {
    const filePath = join(__dirname, 'templates', fileName);
    return readFileSync(filePath, 'utf8');
  }

  private replacePlaceholders(template: string, replacements: Record<string, string>): string {
    return Object.entries(replacements).reduce(
      (html, [key, val]) => html.replace(new RegExp(`{${key}}`, 'g'), val),
      template
    );
  }

  private async sendEmail(payload: {
    to: string;
    subject: string;
    html?: string;
    text?: string;
    attachments?: Array<{
      filename: string;
      content: Buffer;
      contentType: string;
    }>;
  }): Promise<SentMessageInfo> {
    const transporter = createTransporter();
    await transporter.verify();
    const result = await transporter.sendMail({
      from: this.fromEmail,
      ...payload,
    });
    return result as SentMessageInfo;
  }

  async sendVerificationEmail(options: EmailOptions & { verificationCode: string }): Promise<void> {
    const { lang, email, verificationCode } = options;

    const templateFile = lang === 'en' ? 'verification-en.html' : 'verification-ar.html';
    const template = this.loadTemplate(templateFile);
    const html = this.replacePlaceholders(template, {
      verificationCode,
      logo: this.logoUrl,
    });

    await this.sendEmail({
      to: email,
      subject: lang === 'en' ? 'Verify your email' : 'التحقق من بريدك الإلكتروني',
      html,
    });
  }

  async sendPasswordResetEmail(options: EmailOptions & { resetCode: string }): Promise<void> {
    const { lang, email, resetCode } = options;

    const templateFile = lang === 'en' ? 'reset-en.html' : 'reset-ar.html';
    const template = this.loadTemplate(templateFile);
    const html = this.replacePlaceholders(template, {
      resetCode,
      logo: this.logoUrl,
    });

    await this.sendEmail({
      to: email,
      subject: lang === 'en' ? 'Reset your password' : 'إعادة تعيين كلمة المرور الخاصة بك',
      html,
    });
  }

  async sendCertificateEmail(
    type: CertificateType,
    options: EmailOptions
  ): Promise<void> {
    const {
      lang,
      email,
      pdfBuffer,
      classification,
      username,
      id_card,
      certificateName,
    } = options;

    if (!pdfBuffer || !Buffer.isBuffer(pdfBuffer)) {
      throw new Error(
        lang === 'en' ? 'Invalid PDF attachment' : 'مرفق PDF غير صالح'
      );
    }

    const subjectMap: Record<CertificateType, string> = {
      new: lang === 'en' ? 'Your New Certificate' : 'شهادتك الجديدة',
      updated: lang === 'en' ? 'Updated Certificate' : 'شهادة محدثة',
      client: lang === 'en' ? 'Your Certificate' : 'شهادتك',
    };

    const textMap: Record<CertificateType, string> = {
      new: lang === 'en'
        ? `Certificate: ${classification}`
        : `التصنيف: ${classification}`,
      updated: lang === 'en'
        ? `Certificate: ${classification}`
        : `التصنيف: ${classification}`,
      client: lang === 'en'
        ? `Hello ${username}, ID: ${id_card}`
        : `مرحبًا ${username}, رقم الهوية: ${id_card}`,
    };

    await this.sendEmail({
      to: email,
      subject: subjectMap[type],
      text: textMap[type],
      attachments: [
        {
          filename: certificateName,
          content: pdfBuffer,
          contentType: 'application/pdf',
        },
      ],
    });
  }
}
