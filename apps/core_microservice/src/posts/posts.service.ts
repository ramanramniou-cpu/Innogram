import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import _ from 'lodash';

import UserEntity from '@/users/user.entity.js';
import { S3Service } from '../common/services/s3.service.js';

import { CreatePostDto } from './dto/create-post.dto.js';
import { EditPostDto } from './dto/edit-post.dto.js';

import PostEntity from './post.entity.js';
import { filesLimit } from './posts.constants.js';
import { PaginationDto } from './dto/pagination.dto.js';

@Injectable()
export class PostsService {
  constructor(
    @InjectRepository(UserEntity)
    private readonly userRepository: Repository<UserEntity>,
    @InjectRepository(PostEntity)
    private readonly postRepository: Repository<PostEntity>,
    private readonly s3Service: S3Service,
  ) {}

  async create(
    body: CreatePostDto,
    files: Express.Multer.File[],
  ): Promise<PostEntity> {
    const user = await this.userRepository.findOneBy({ id: body.userId });

    if (!user) throw new NotFoundException(`User ${body.userId} not found`);

    const mediaFiles = await Promise.all(
      files.map(async (file) => {
        const uniqueId = crypto.randomUUID();

        await this.s3Service.uploadFile(uniqueId, file.buffer, file.mimetype);

        return uniqueId;
      }),
    );

    return await this.postRepository.save({
      content: body.content,
      userId: user,
      mediaFiles,
    });
  }

  async edit(
    body: EditPostDto,
    files: Express.Multer.File[],
    id: string,
  ): Promise<unknown[]> {
    const post = await this.postRepository.findOneBy({ id });

    if (!post) throw new NotFoundException(`Post ${id} not found`);

    const isFilesNumberExceeded =
      _.size(post.mediaFiles) -
        _.size(body.mediaFilesToDelete) +
        _.size(files) >
      filesLimit;

    if (isFilesNumberExceeded) {
      throw new BadRequestException(
        `Maximum limit of ${filesLimit} files exceeded.`,
      );
    }

    const isAllFilesBelongToPost = _.every(body.mediaFilesToDelete, (i) =>
      _.includes(post?.mediaFiles, i),
    );

    if (!isAllFilesBelongToPost) {
      throw new BadRequestException(
        `Some deleting files not belong to this post`,
      );
    }

    const mediaFiles = await Promise.all(
      files.map(async (file) => {
        const uniqueId = crypto.randomUUID();

        await this.s3Service.uploadFile(uniqueId, file.buffer, file.mimetype);

        return uniqueId;
      }),
    );

    return await Promise.all([
      this.postRepository.save({
        id,
        content: body.content,
        mediaFiles: _.difference(
          post?.mediaFiles,
          body.mediaFilesToDelete ?? [],
        ).concat(mediaFiles),
      }),
      ...(body.mediaFilesToDelete ?? []).map(this.s3Service.deleteFile),
    ]);
  }

  // TODO: check isDeleted and isArchived flags in find method everywhere

  async find({
    skip = 0,
    take = 10,
    userId,
  }: PaginationDto & { userId: string }): Promise<
    Omit<PostEntity, 'likedUserIds'>[]
  > {
    const posts = await this.postRepository.find({
      where: { user: { id: userId }, isDeleted: false, isArchived: false },
      order: { updatedAt: 'DESC' },
      skip,
      take,
      relations: { user: true },
    });

    return posts.map(({ likedUserIds, ...post }) => ({
      ...post,
      likesCount: _.size(likedUserIds),
    }));
  }

  async getPreferences({
    skip = 0,
    take = 10,
    userId,
  }: PaginationDto & { userId: string }): Promise<
    Omit<PostEntity, 'likedUserIds'>[]
  > {
    const user = await this.userRepository.findOne({
      where: { id: userId },
      relations: { following: true },
    });

    if (!user) throw new NotFoundException(`User ${userId} not found`);

    const posts = await this.postRepository.find({
      where: {
        user: { id: In(user.following.map((u) => u.id)) },
        isDeleted: false,
        isArchived: false,
      },
      order: { updatedAt: 'DESC' },
      skip,
      take,
      relations: { user: true },
    });

    return posts.map(({ likedUserIds, ...post }) => ({
      ...post,
      likesCount: _.size(likedUserIds),
    }));
  }

  async delete(id: string): Promise<unknown[]> {
    const post = await this.postRepository.findOneBy({ id });

    if (!post) throw new NotFoundException(`Post ${id} not found`);

    post.mediaFiles.forEach((key) => {
      this.s3Service.deleteFile(key);
    });

    return await Promise.all([
      this.postRepository.save({ ...post, isDeleted: true }),
      ...post.mediaFiles.map(this.s3Service.deleteFile),
    ]);
  }

  async archive(id: string): Promise<PostEntity> {
    const post = await this.postRepository.findOneBy({ id });

    if (!post) throw new NotFoundException(`Post ${id} not found`);

    return await this.postRepository.save({
      ...post,
      isArchived: !post.isArchived,
    });
  }
}
