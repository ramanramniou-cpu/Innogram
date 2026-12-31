import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Put,
  Query,
  UploadedFiles,
  UseInterceptors,
} from '@nestjs/common';
import { FilesInterceptor } from '@nestjs/platform-express';

import { CurrentUser } from '@/common/decorators/current-user.decorator.js';
import { Auth } from '@/common/decorators/auth.decorator.js';

import { PaginationDto } from '../common/dto/pagination.dto.js';
import { CreatePostDto } from './dto/create-post.dto.js';
import { EditPostDto } from './dto/edit-post.dto.js';

import { PostsService } from './posts.service.js';
import { filesLimit } from './posts.constants.js';
import { getPostParseFilePipe } from './posts.utils.js';

@Controller('posts')
export class PostsController {
  constructor(private readonly postsService: PostsService) {}

  @Get(':userId/preferences')
  getPreferences(
    @Query() paginationDto: PaginationDto,
    @Param('userId', ParseUUIDPipe) userId: string,
  ) {
    return this.postsService.getPreferences({ ...paginationDto, userId });
  }

  @Get(':userId')
  find(
    @Query() paginationDto: PaginationDto,
    @Param('userId', ParseUUIDPipe) userId: string,
  ) {
    return this.postsService.find({ ...paginationDto, userId });
  }

  @Auth()
  @Delete(':id')
  delete(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser('userId', ParseUUIDPipe) currentUserId: string,
  ) {
    return this.postsService.delete(id, currentUserId);
  }

  @Auth()
  @Patch('/archive/:id')
  archive(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser('userId', ParseUUIDPipe) currentUserId: string,
  ) {
    return this.postsService.archive(id, currentUserId);
  }

  @Auth()
  @Post()
  @UseInterceptors(FilesInterceptor('files', filesLimit))
  create(
    @UploadedFiles(getPostParseFilePipe()) files: Express.Multer.File[],
    @Body() body: CreatePostDto,
    @CurrentUser('userId', ParseUUIDPipe) currentUserId: string,
  ) {
    return this.postsService.create(body, files, currentUserId);
  }

  @Auth()
  @Put(':id')
  @UseInterceptors(FilesInterceptor('files', filesLimit))
  edit(
    @Param('id', ParseUUIDPipe) id: string,
    @UploadedFiles(getPostParseFilePipe({ fileIsRequired: false }))
    files: Express.Multer.File[],
    @Body() body: EditPostDto,
    @CurrentUser('userId', ParseUUIDPipe) currentUserId: string,
  ) {
    return this.postsService.edit(body, files, id, currentUserId);
  }
}
