import {
  Body,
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

  @Auth()
  @Patch('/like/:postId')
  like(
    @CurrentUser('userId', ParseUUIDPipe) currentUserId: string,
    @Param('postId', ParseUUIDPipe) postId: string,
  ) {
    return this.usersService.like(currentUserId, postId);
  }

  @Auth()
  @Patch('/follow/:followingId')
  follow(
    @CurrentUser('userId', ParseUUIDPipe) currentUserId: string,
    @Param('followingId', ParseUUIDPipe) followingId: string,
  ) {
    return this.usersService.follow(currentUserId, followingId);
  }

  @Auth()
  @Patch('/remove-follower/:followerId')
  removeFollower(
    @CurrentUser('userId', ParseUUIDPipe) currentUserId: string,
    @Param('followerId', ParseUUIDPipe) followerId: string,
  ) {
    return this.usersService.removeFollower(currentUserId, followerId);
  }

  @Auth()
  @Patch('')
  edit(
    @CurrentUser('userId', ParseUUIDPipe) currentUserId: string,
    @Body() body: EditUserDto,
  ) {
    return this.usersService.edit(currentUserId, body);
  }
}
