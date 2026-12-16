import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { S3Service } from '@/common/services/s3.service.js';
import CommentEntity from '@/comments/comment.entity.js';
import UserEntity from '@/users/user.entity.js';

import PostEntity from './post.entity.js';
import { PostsService } from './posts.service.js';
import { PostsController } from './posts.controller.js';

@Module({
  imports: [TypeOrmModule.forFeature([PostEntity, UserEntity, CommentEntity])],
  controllers: [PostsController],
  providers: [PostsService, S3Service],
  exports: [PostsService],
})
export class PostsModule {}
