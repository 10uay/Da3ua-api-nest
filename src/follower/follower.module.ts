import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { FollowerController } from './follower.controller';
import { FollowerService } from './follower.service';
import { User } from 'src/common/entities/user.entity';
import { Follower } from './entities/follower.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([User]),
    TypeOrmModule.forFeature([Follower]),
  ],
  controllers: [FollowerController],
  providers: [FollowerService],
})
export class FollowerModule { }
