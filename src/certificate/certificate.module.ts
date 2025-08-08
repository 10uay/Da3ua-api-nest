import { Module } from '@nestjs/common';
import { User } from 'src/common/entities/user.entity';
import { Certificate } from './entities/certificate.entity';
import { CertificateController } from './certificate.controller';
import { CertificateService } from './certificate.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CertificateQR } from './entities/certificate-qr.embeddable';
import { CertificateImage } from './entities/certificate-image.embeddable';
import { CertificateText } from './entities/certificate-text.embeddable';
import { Follower } from 'src/follower/entities/follower.entity';
import { Document } from 'src/follower/entities/document.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      User,
      Follower,
      Document,
      Certificate,
      CertificateImage,
      CertificateText,
      CertificateQR,
    ]),
  ],
  controllers: [CertificateController],
  providers: [CertificateService],
})
export class CertificateModule { }
