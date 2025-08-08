export type EmailType = 'verification' | 'passwordReset';
export type CertificateType = 'new' | 'updated' | 'client';

export interface EmailOptions {
  lang: string;
  email: string;
  username: string;
  pdfBuffer?: Buffer;
  classification?: string;
  id_card?: string;
  certificateName: string;
}
