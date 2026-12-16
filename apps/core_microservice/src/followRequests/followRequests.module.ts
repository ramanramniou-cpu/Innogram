import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import UserEntity from '@/users/user.entity.js';

import FollowRequestEntity from './followRequest.entity.js';
import { FollowRequestsController } from './followRequests.controller.js';
import { FollowRequestsService } from './followRequests.service.js';

@Module({
  imports: [TypeOrmModule.forFeature([FollowRequestEntity, UserEntity])],
  controllers: [FollowRequestsController],
  providers: [FollowRequestsService],
  exports: [FollowRequestsService],
})
export class FollowRequestsModule {}
