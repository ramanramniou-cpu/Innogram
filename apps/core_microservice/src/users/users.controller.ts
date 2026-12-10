import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Put,
  Query,
} from '@nestjs/common';

import { PaginationDto } from './dto/pagination.dto.js';
import { CreateUserDto } from './dto/create-user.dto.js';
import { EditUserDto } from './dto/edit-user.dto.js';

import { UsersService } from './users.service.js';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  find(@Query() paginationDto: PaginationDto) {
    return this.usersService.find(paginationDto);
  }

  @Get(':userId/followers')
  findFollowers(
    @Param('userId', ParseUUIDPipe) userId: string,
    @Query() paginationDto: PaginationDto,
  ) {
    return this.usersService.findFollowers({ userId, ...paginationDto });
  }

  @Get(':userId/followings')
  findFollowings(
    @Param('userId', ParseUUIDPipe) userId: string,
    @Query() paginationDto: PaginationDto,
  ) {
    return this.usersService.findFollowings({ userId, ...paginationDto });
  }

  @Get(':userId/sent-follow-requests')
  findSentFollowRequests(
    @Param('userId', ParseUUIDPipe) userId: string,
    @Query() paginationDto: PaginationDto,
  ) {
    return this.usersService.findSentFollowRequests({
      userId,
      ...paginationDto,
    });
  }

  @Get(':userId/received-follow-requests')
  findReceivedFollowRequests(
    @Param('userId', ParseUUIDPipe) userId: string,
    @Query() paginationDto: PaginationDto,
  ) {
    return this.usersService.findReceivedFollowRequests({
      userId,
      ...paginationDto,
    });
  }

  @Patch('/:userId/like/posts/:postId')
  like(
    @Param('userId', ParseUUIDPipe) userId: string,
    @Param('postId', ParseUUIDPipe) postId: string,
  ) {
    return this.usersService.like(userId, postId);
  }

  @Patch('/:followerId/follow/:followingId')
  follow(
    @Param('followerId', ParseUUIDPipe) followerId: string,
    @Param('followingId', ParseUUIDPipe) followingId: string,
  ) {
    return this.usersService.follow(followerId, followingId);
  }

  @Patch('/:followerId/cancel-following/:followingId')
  cancelFollowing(
    @Param('followerId', ParseUUIDPipe) followerId: string,
    @Param('followingId', ParseUUIDPipe) followingId: string,
  ) {
    return this.usersService.cancelFollowing(followerId, followingId);
  }

  @Patch('/:followerId/request-following/:followingId')
  requestFollowing(
    @Param('followerId', ParseUUIDPipe) followerId: string,
    @Param('followingId', ParseUUIDPipe) followingId: string,
  ) {
    return this.usersService.requestFollowing(followerId, followingId);
  }

  @Patch('/:followerId/unrequest-following/:followingId')
  unrequestFollowing(
    @Param('followerId', ParseUUIDPipe) followerId: string,
    @Param('followingId', ParseUUIDPipe) followingId: string,
  ) {
    return this.usersService.unrequestFollowing(followerId, followingId);
  }

  @Patch('/:userId/accept-request/:followingId')
  acceptFollowRequest(
    @Param('targetUserId', ParseUUIDPipe) targetUserId: string,
    @Param('followerId', ParseUUIDPipe) followerId: string,
  ) {
    return this.usersService.acceptFollowRequest(targetUserId, followerId);
  }

  @Patch('/:targetUserId/deny-request/:followerId')
  denyFollowRequest(
    @Param('targetUserId', ParseUUIDPipe) targetUserId: string,
    @Param('followerId', ParseUUIDPipe) followerId: string,
  ) {
    return this.usersService.denyFollowRequest(targetUserId, followerId);
  }

  @Patch('/:targetUserId/remove-follower/:followerId')
  removeFollower(
    @Param('targetUserId', ParseUUIDPipe) targetUserId: string,
    @Param('followerId', ParseUUIDPipe) followerId: string,
  ) {
    return this.usersService.removeFollower(targetUserId, followerId);
  }

  @Post()
  create(@Body() body: CreateUserDto) {
    return this.usersService.create(body);
  }

  @Patch(':userId')
  edit(
    @Param('userId', ParseUUIDPipe) userId: string,
    @Body() body: EditUserDto,
  ) {
    return this.usersService.edit(userId, body);
  }
}
