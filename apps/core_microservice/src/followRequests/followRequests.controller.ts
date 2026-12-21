import {
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Query,
} from '@nestjs/common';

import { PaginationDto } from '@/common/dto/pagination.dto.js';

import { FollowRequestsService } from './followRequests.service.js';
import { FollowRequestStatus } from './followRequest.entity.js';

@Controller('follow-requests')
export class FollowRequestsController {
  constructor(private readonly followRequestsService: FollowRequestsService) {}

  @Get('/sent/:followerId')
  async getSentFollowRequests(
    @Param('followerId', ParseUUIDPipe) followerId: string,
    @Query() paginationDto: PaginationDto,
  ) {
    return this.followRequestsService.getSentFollowRequests(
      followerId,
      paginationDto,
    );
  }

  @Get('/received/:followingId')
  async getReceivedFollowRequests(
    @Param('followingId', ParseUUIDPipe) followingId: string,
    @Query() paginationDto: PaginationDto,
  ) {
    return this.followRequestsService.getReceivedFollowRequests(
      followingId,
      paginationDto,
    );
  }

  @Patch('/:requestId/cancel-request')
  cancelRequest(@Param('requestId', ParseUUIDPipe) requestId: string) {
    return this.followRequestsService.changeRequestStatus(
      requestId,
      FollowRequestStatus.CANCELED,
    );
  }

  @Patch('/:requestId/reject-request')
  rejectRequest(@Param('requestId', ParseUUIDPipe) requestId: string) {
    return this.followRequestsService.changeRequestStatus(
      requestId,
      FollowRequestStatus.REJECTED,
    );
  }

  @Patch('/:followerId/request/:followingId')
  requestFollowing(
    @Param('followerId', ParseUUIDPipe) followerId: string,
    @Param('followingId', ParseUUIDPipe) followingId: string,
  ) {
    return this.followRequestsService.requestFollowing(followerId, followingId);
  }

  @Patch('/:requestId/accept-request')
  acceptFollowRequest(@Param('requestId', ParseUUIDPipe) requestId: string) {
    return this.followRequestsService.acceptFollowRequest(requestId);
  }
}
