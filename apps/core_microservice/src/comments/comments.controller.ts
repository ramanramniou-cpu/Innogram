import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';

import { CurrentUser } from '@/common/decorators/current-user.decorator.js';
import { Auth } from '@/common/decorators/auth.decorator.js';

import { PaginationDto } from '@/common/dto/pagination.dto.js';

import { CommentsService } from './comments.service.js';
import { CreateCommentDto } from './dto/create-comment.dto.js';
import { EditCommentDto } from './dto/edit-comment.dto.js';

@Controller('comments')
export class CommentsController {
  constructor(private readonly commentsService: CommentsService) {}

  @Get(':postId')
  async find(
    @Param('postId', ParseUUIDPipe) postId: string,
    @Query() paginationDto: PaginationDto,
  ) {
    return this.commentsService.find(postId, paginationDto);
  }

  @Auth()
  @Delete(':commentId')
  async delete(
    @Param('commentId', ParseUUIDPipe) commentId: string,
    @CurrentUser('userId', ParseUUIDPipe) currentUserId: string,
  ) {
    return this.commentsService.delete(commentId, currentUserId);
  }

  @Auth()
  @Patch(':commentId/like')
  async like(
    @Param('commentId', ParseUUIDPipe) commentId: string,
    @CurrentUser('userId', ParseUUIDPipe) currentUserId: string,
  ) {
    return this.commentsService.like(commentId, currentUserId);
  }

  @Auth()
  @Patch(':commentId')
  async edit(
    @Param('commentId', ParseUUIDPipe) commentId: string,
    @CurrentUser('userId', ParseUUIDPipe) currentUserId: string,
    @Body() body: EditCommentDto,
  ) {
    return this.commentsService.edit(commentId, body, currentUserId);
  }

  @Auth()
  @Post()
  async create(
    @Body() body: CreateCommentDto,
    @CurrentUser('userId', ParseUUIDPipe) currentUserId: string,
  ) {
    return this.commentsService.create(body, currentUserId);
  }
}
