import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { User } from 'src/common/entities/user.entity';
import { IsEnum, Length, Matches } from 'class-validator';

export enum CardBrand {
  VISA = 'visa',
  MASTERCARD = 'mastercard',
  AMEX = 'amex',
  DISCOVER = 'discover',
  OTHER = 'other',
}

@Entity('card')
export class Card {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => User, (user) => user.cards, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  user: User;

  @Column()
  @Matches(/^\d{4}$/, { message: 'Last 4 digits must be 4 numbers' })
  cardNumber: string;

  @Column({ length: 100 })
  @Length(1, 100, { message: 'Card holder name cannot exceed 100 characters' })
  cardHolder: string;

  @Column({ type: 'date' })
  expiration: Date;

  @Column({ type: 'enum', enum: CardBrand, default: CardBrand.OTHER })
  @IsEnum(CardBrand)
  brand: CardBrand;

  @Column({ unique: true, select: false })
  token: string;

  // @Column({ default: false })
  // @IsBoolean()
  // isDefault: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
