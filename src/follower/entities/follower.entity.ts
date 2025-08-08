import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
  OneToMany,
} from 'typeorm';
import { Document } from './document.entity';

@Entity('followers')
@Index(['email'], { unique: true })
export class Follower {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @OneToMany(() => Document, (document) => document.follower, {
    cascade: true,
    onDelete: 'CASCADE',
  })
  documents: Document[];

  @Column({ type: 'varchar', length: 64 })
  username: string;

  @Column({ type: 'varchar', length: 128 })
  email: string;

  @Column({ type: 'int', unsigned: true })
  serialNumber: number;

  @CreateDateColumn({ type: 'timestamp with time zone' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamp with time zone' })
  updatedAt: Date;
}
