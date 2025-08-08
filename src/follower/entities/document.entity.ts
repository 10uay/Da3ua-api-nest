import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  Index,
  ManyToOne,
  CreateDateColumn,
} from 'typeorm';
import { User } from 'src/common/entities/user.entity';
import { Certificate } from 'src/certificate/entities/certificate.entity';
import { Follower } from './follower.entity';

@Entity('documents')
export class Document {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Follower, (follower) => follower.documents, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  follower: Follower;

  @ManyToOne(() => User, { nullable: false, eager: false, onDelete: 'CASCADE' })
  @Index()
  user: User;

  @ManyToOne(() => Certificate, { nullable: false, eager: false, onDelete: 'CASCADE' })
  @Index()
  certificate: Certificate;

  @Column({ type: 'varchar', length: 255 })
  path: string;

  @CreateDateColumn({ type: 'timestamp with time zone' })
  createdAt: Date;
}
