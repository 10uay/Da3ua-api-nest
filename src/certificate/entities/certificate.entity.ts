import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  ManyToOne,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { User } from 'src/common/entities/user.entity';
import { CertificateImage } from './certificate-image.embeddable';
import { CertificateText } from './certificate-text.embeddable';
import { CertificateQR } from './certificate-qr.embeddable';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsInt,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { CertificateBackground } from './certificate-background.embeddable';

export type Classification =
  | 'trainee'
  | 'appreciation'
  | 'congratulations'
  | 'event'
  | 'advertise'
  | 'other';

export type Accessibility = 'private' | 'public';
export type Language = 'EN' | 'AR';

@Entity('certificates')
export class Certificate {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => User, (user) => user.certificates, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  owner: User;

  @Column({
    type: 'enum',
    enum: [
      'trainee',
      'appreciation',
      'congratulations',
      'event',
      'advertise',
      'other',
    ],
  })
  classification: Classification;

  @Column({ unique: true, length: 30 })
  name: string;

  @Column({ type: 'enum', enum: ['private', 'public'], default: 'public' })
  accessibility: Accessibility;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 1.00 })
  price: number;

  @Column({ type: 'enum', enum: ['EN', 'AR'] })
  language: Language;

  @Column({ type: 'jsonb' })
  @ValidateNested()
  @Type(() => CertificateBackground)
  background: CertificateBackground;

  @Column({ type: 'jsonb', nullable: true })
  @ValidateNested({ each: true })
  @Type(() => CertificateImage)
  images: CertificateImage[];

  @Column({ type: 'jsonb', nullable: true })
  @ValidateNested({ each: true })
  @Type(() => CertificateText)
  texts: CertificateText[];

  @Column({ type: 'jsonb', nullable: true })
  @ValidateNested()
  @Type(() => CertificateQR)
  qr: CertificateQR;

  @CreateDateColumn({ type: 'timestamp with time zone' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamp with time zone' })
  updatedAt: Date;
}
