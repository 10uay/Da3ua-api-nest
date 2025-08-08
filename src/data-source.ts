// src/data-source.ts
import { DataSource } from 'typeorm';
// import { Certificate } from './certificate/entities/certificate.entity';
// import { CertificateText } from './certificate/certificate-text.entity';
// import { CertificateImage } from './certificate/certificate-image.entity';
// import { CertificateQR } from './certificate/entities/certificate-qr.entity';
import { User } from './common/entities/user.entity';
import { Card } from './card/card.entity';
import { Follower } from './follower/entities/follower.entity';

export const AppDataSource = new DataSource({
  type: 'postgres',
  host: 'localhost',
  port: 5432,
  username: 'postgres',
  password: '5566',
  database: 'demo',
  synchronize: false, // stop using true
  entities: [
    User,
    Card,
    Follower,
    // Certificate,
    // CertificateImage,
    // CertificateText,
    // CertificateQR,
  ],
  migrations: ['src/migrations/*.ts'],
});
