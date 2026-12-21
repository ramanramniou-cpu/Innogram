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

  @Delete(':id')
  delete(@Param('id', ParseUUIDPipe) id: string) {
    return this.postsService.delete(id);
  }

  @Patch('/archive/:id')
  archive(@Param('id', ParseUUIDPipe) id: string) {
    return this.postsService.archive(id);
  }

  @Post()
  @UseInterceptors(FilesInterceptor('files', filesLimit))
  create(
    @UploadedFiles(getPostParseFilePipe()) files: Express.Multer.File[],
    @Body() body: CreatePostDto,
  ) {
    return this.postsService.create(body, files);
  }

  @Put(':id')
  @UseInterceptors(FilesInterceptor('files', filesLimit))
  edit(
    @Param('id', ParseUUIDPipe) id: string,
    @UploadedFiles(getPostParseFilePipe({ fileIsRequired: false }))
    files: Express.Multer.File[],
    @Body() body: EditPostDto,
  ) {
    return this.postsService.edit(body, files, id);
  }
}
