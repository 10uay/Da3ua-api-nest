import { CardController } from './card.controller';
import { Module } from '@nestjs/common';
import { CardService } from './card.service';
import { Card } from './card.entity';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from 'src/common/entities/user.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Card]), TypeOrmModule.forFeature([User])],
  controllers: [CardController],
  providers: [CardService],
})
export class CardModule { }
