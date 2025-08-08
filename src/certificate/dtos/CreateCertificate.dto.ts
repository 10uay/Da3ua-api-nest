import {
  IsEnum,
  IsString,
  Length,
  IsNumber,
  Min,
  ValidateNested,
  IsOptional,
  IsArray,
} from 'class-validator';
import { Type } from 'class-transformer';
import { CertificateBackground } from '../entities/certificate-background.embeddable';
import { CertificateImage } from '../entities/certificate-image.embeddable';
import { CertificateText } from '../entities/certificate-text.embeddable';
import { CertificateQR } from '../entities/certificate-qr.embeddable';


export class CreateCertificateDto {
  @IsEnum(['trainee', 'appreciation', 'congratulations', 'event', 'advertise', 'other'])
  classification: 'trainee' | 'appreciation' | 'congratulations' | 'event' | 'advertise' | 'other';

  @IsString()
  @Length(1, 30)
  name: string;

  @IsEnum(['private', 'public'])
  accessibility: 'private' | 'public';

  // id of Owner

  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  price: number;

  @IsEnum(['EN', 'AR'])
  language: 'EN' | 'AR';

  @ValidateNested()
  @Type(() => CertificateBackground)
  background: CertificateBackground;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CertificateImage)
  images?: CertificateImage[];

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CertificateText)
  texts?: CertificateText[];

  @IsOptional()
  @ValidateNested()
  @Type(() => CertificateQR)
  qr?: CertificateQR;
}
