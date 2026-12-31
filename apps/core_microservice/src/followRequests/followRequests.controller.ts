import {
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Query,
} from '@nestjs/common';

import { Auth } from '@/common/decorators/auth.decorator.js';
import { CurrentUser } from '@/common/decorators/current-user.decorator.js';

import { PaginationDto } from '@/common/dto/pagination.dto.js';

import { FollowRequestsService } from './followRequests.service.js';
import { FollowRequestStatus } from './followRequest.entity.js';

@Controller('follow-requests')
export class FollowRequestsController {
  constructor(private readonly followRequestsService: FollowRequestsService) {}

  @Auth()
  @Get('/sent/:followerId')
  async getSentFollowRequests(
    @CurrentUser('userId', ParseUUIDPipe) currentUserId: string,
    @Query() paginationDto: PaginationDto,
  ) {
    return this.followRequestsService.getSentFollowRequests(
      currentUserId,
      paginationDto,
    );
  }

  @Auth()
  @Get('/received')
  async getReceivedFollowRequests(
    @CurrentUser('userId', ParseUUIDPipe) currentUserId: string,
    @Query() paginationDto: PaginationDto,
  ) {
    return this.followRequestsService.getReceivedFollowRequests(
      currentUserId,
      paginationDto,
    );
  }

  @Auth()
  @Patch('/:requestId/cancel-request')
  cancelRequest(
    @Param('requestId', ParseUUIDPipe) requestId: string,
    @CurrentUser('userId', ParseUUIDPipe) currentUserId: string,
  ) {
    return this.followRequestsService.changeRequestStatus(
      requestId,
      FollowRequestStatus.CANCELED,
      (i) => i.followerId === currentUserId,
    );
  }

  @Auth()
  @Patch('/:requestId/reject-request')
  rejectRequest(
    @Param('requestId', ParseUUIDPipe) requestId: string,
    @CurrentUser('userId', ParseUUIDPipe) currentUserId: string,
  ) {
    return this.followRequestsService.changeRequestStatus(
      requestId,
      FollowRequestStatus.REJECTED,
      (i) => i.followingId === currentUserId,
    );
  }

  @Auth()
  @Patch('/request/:followingId')
  requestFollowing(
    @CurrentUser('userId', ParseUUIDPipe) currentUserId: string,
    @Param('followingId', ParseUUIDPipe) followingId: string,
  ) {
    return this.followRequestsService.requestFollowing(
      currentUserId,
      followingId,
    );
  }

  @Auth()
  @Patch('/:requestId/accept-request')
  acceptFollowRequest(
    @Param('requestId', ParseUUIDPipe) requestId: string,
    @CurrentUser('userId', ParseUUIDPipe) currentUserId: string,
  ) {
    return this.followRequestsService.acceptFollowRequest(
      requestId,
      currentUserId,
    );
  }
}
