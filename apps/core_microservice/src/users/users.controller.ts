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

  @Get(':userId/recieved-follow-requests')
  findReceivedFollowRequests(
    @Param('userId', ParseUUIDPipe) userId: string,
    @Query() paginationDto: PaginationDto,
  ) {
    return this.usersService.findReceivedFollowRequests({
      userId,
      ...paginationDto,
    });
  }

  @Patch('/:userId/accept/:followingId')
  acceptFollowingUser(
    @Param('userId', ParseUUIDPipe) userId: string,
    @Param('followingId', ParseUUIDPipe) followingId: string,
  ) {
    return this.usersService.acceptFollowingUser(userId, followingId);
  }

  @Patch('/:userId/like/posts/:postId')
  like(
    @Param('userId', ParseUUIDPipe) userId: string,
    @Param('postId', ParseUUIDPipe) postId: string,
  ) {
    return this.usersService.like(userId, postId);
  }

  // To become following/unfollowing user or send/unsend request to private user
  @Patch('/:followerId/follow/:followingId')
  follow(
    @Param('followerId', ParseUUIDPipe) followerId: string,
    @Param('followingId', ParseUUIDPipe) followingId: string,
  ) {
    return this.usersService.follow(followerId, followingId);
  }

  // To remove user from followers or receivedFollowRequests
  @Patch('/:targetUserId/unfollow/:followerId')
  unfollow(
    @Param('targetUserId', ParseUUIDPipe) targetUserId: string,
    @Param('followerId', ParseUUIDPipe) followerId: string,
  ) {
    return this.usersService.unfollowUser(targetUserId, followerId);
  }

  @Post()
  create(@Body() body: CreateUserDto) {
    return this.usersService.create(body);
  }

  @Put(':userId')
  edit(
    @Param('userId', ParseUUIDPipe) userId: string,
    @Body() body: EditUserDto,
  ) {
    return this.usersService.edit(userId, body);
  }
}
