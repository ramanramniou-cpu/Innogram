import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Put,
  Query,
  UploadedFiles,
  UseInterceptors,
} from '@nestjs/common';
import { FilesInterceptor } from '@nestjs/platform-express';

import { PostsService } from './posts.service.js';
import { CreatePostDto } from './dto/create-post.dto.js';
import { EditPostDto } from './dto/edit-post.dto.js';
import { filesLimit, getPostParseFilePipe } from './posts.constants.js';

@Controller('posts')
export class PostsController {
  constructor(private readonly postsService: PostsService) {}

  @Get()
  find(@Query('take') take: number, @Query('skip') skip: number) {
    return this.postsService.find({ take, skip });
  }

  @Patch('/delete/:id')
  delete(@Param('id') id: string) {
    return this.postsService.delete(id);
  }

  @Patch('/archive/:id')
  archive(@Param('id') id: string) {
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
    @Param('id') id: string,
    @UploadedFiles(getPostParseFilePipe({ fileIsRequired: false }))
    files: Express.Multer.File[],
    @Body() body: EditPostDto,
  ) {
    return this.postsService.edit(body, files, id);
  }
}
