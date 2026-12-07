import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { PostsService } from './posts.service.js';
import { PostsController } from './posts.controller.js';

import PostEntity from './post.entity.js';
import { S3Service } from '../common/services/s3.service.js';
// import UserEntity from '../users/user.entity.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([PostEntity]),
    // TypeOrmModule.forFeature([UserEntity]),
  ],
  controllers: [PostsController],
  providers: [PostsService, S3Service],
  exports: [PostsService],
})
export class PostsModule {}
