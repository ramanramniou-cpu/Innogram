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

  @Delete(':commentId')
  async delete(@Param('commentId', ParseUUIDPipe) commentId: string) {
    return this.commentsService.delete(commentId);
  }

  @Patch(':commentId/like-by/:userId')
  async like(
    @Param('commentId', ParseUUIDPipe) commentId: string,
    @Param('userId', ParseUUIDPipe) userId: string,
  ) {
    return this.commentsService.like(commentId, userId);
  }

  @Patch(':commentId')
  async edit(
    @Param('commentId', ParseUUIDPipe) commentId: string,
    @Body() body: EditCommentDto,
  ) {
    return this.commentsService.edit(commentId, body);
  }

  @Post()
  async create(@Body() body: CreateCommentDto) {
    return this.commentsService.create(body);
  }
}
