import nodemailer, { Transporter, SentMessageInfo } from 'nodemailer';

export const createTransporter = (): Transporter<SentMessageInfo> => {
  const isProd = process.env.NODE_ENV === 'production';

  return nodemailer.createTransport(
    isProd
      ? {
        service: 'gmail',
        auth: {
          user: process.env.EMAIL_OWNER,
          pass: process.env.PASS_OWNER,
        },
        tls: { rejectUnauthorized: true },
      }
      : {
        host: 'mail.alarqambh.com',
        port: 587,
        secure: false,
        auth: {
          user: process.env.USER_AUTH,
          pass: process.env.PASS_AUTH,
        },
        tls: { rejectUnauthorized: false },
        connectionTimeout: 10000,
        logger: true,
        debug: true,
      }
  );
};
