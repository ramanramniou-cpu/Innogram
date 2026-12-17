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

import { PaginationDto } from '@/common/dto/pagination.dto.js';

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
