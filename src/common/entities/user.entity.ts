import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
  Index,
} from 'typeorm';
import { Card } from 'src/card/card.entity';
import { Certificate } from 'src/certificate/entities/certificate.entity';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'enum', enum: ['admin', 'user'], default: 'user' })
  role: string;

  @Column({ type: 'varchar', length: 64 })
  @Index({ unique: true })
  username: string;

  @Column({ type: 'varchar', length: 128 })
  @Index({ unique: true })
  email: string;

  @Column({ type: 'varchar', length: 255, select: false })
  password: string;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 1.00 })
  balance: number;

  @Column({ type: 'timestamp with time zone' })
  balanceExpiresAt: Date;

  @Column({ type: 'varchar', length: 32, unique: true })
  @Index()
  idCard: string;

  @OneToMany(() => Card, (card) => card.user, {
    nullable: true,
  })
  cards: Card[];

  // @OneToMany(() => Follower, (follower) => follower.user, {
  //   cascade: true,
  // })
  // followers: Follower[];

  @OneToMany(() => Certificate, (certificate) => certificate.owner, {
    cascade: true,
  })
  certificates: Certificate[];

  @Column({ default: false })
  isVerified: boolean;

  @Column({ type: 'int', nullable: true })
  resetPasswordCode: number | null;

  @Column({ type: 'timestamp', nullable: true })
  resetPasswordExpiresAt: Date | null;

  @Column({ type: 'int', nullable: true })
  verificationCode: number | null;

  @Column({ type: 'timestamp', nullable: true })
  verificationCodeExpiresAt: Date | null;

  @CreateDateColumn({ type: 'timestamp with time zone' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamp with time zone' })
  updatedAt: Date;
}
