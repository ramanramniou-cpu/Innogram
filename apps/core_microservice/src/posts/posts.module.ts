import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import UserEntity from '@/users/user.entity.js';

// import { S3Service } from '@repo/glo';

import { formatDate } from '@shared/';

import PostEntity from './post.entity.js';
import { PostsService } from './posts.service.js';
import { PostsController } from './posts.controller.js';

console.log(formatDate(new Date()));

@Module({
  imports: [TypeOrmModule.forFeature([PostEntity, UserEntity])],
  controllers: [PostsController],
  providers: [PostsService],
  exports: [PostsService],
})
export class PostsModule {}
