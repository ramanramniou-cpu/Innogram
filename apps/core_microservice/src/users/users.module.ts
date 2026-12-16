import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { S3Service } from '@/common/services/s3.service.js';
import CommentEntity from '@/comments/comment.entity.js';
import FollowRequestEntity from '@/followRequests/followRequest.entity.js';
import PostEntity from '@/posts/post.entity.js';

import { UsersService } from './users.service.js';
import { UsersController } from './users.controller.js';

import UserEntity from './user.entity.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      UserEntity,
      PostEntity,
      CommentEntity,
      FollowRequestEntity,
    ]),
  ],
  controllers: [UsersController],
  providers: [UsersService, S3Service],
  exports: [UsersService],
})
export class UsersModule {}
