import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import FollowRequestEntity from '@/followRequests/followRequest.entity.js';
import PostEntity from '@/posts/post.entity.js';

import { UsersService } from './users.service.js';
import { UsersController } from './users.controller.js';

import UserEntity from './user.entity.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([UserEntity, PostEntity, FollowRequestEntity]),
  ],
  controllers: [UsersController],
  providers: [UsersService],
  exports: [UsersService],
})
export class UsersModule {}
