import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import lodash from 'lodash';

import UserEntity from '@/users/user.entity.js';
import { S3Service } from '@innogram/shared/nest';

import { CreatePostDto } from './dto/create-post.dto.js';
import { EditPostDto } from './dto/edit-post.dto.js';

import PostEntity from './post.entity.js';
import { filesLimit } from './posts.constants.js';
import { PaginationDto } from '../common/dto/pagination.dto.js';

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
    currentUserId: string,
  ): Promise<PostEntity> {
    const user = await this.userRepository.findOneBy({ id: currentUserId });

    if (!user) throw new NotFoundException(`User ${currentUserId} not found`);

    const mediaFiles = await Promise.all(
      files.map(async (file) => {
        const uniqueId = crypto.randomUUID();

        await this.s3Service.uploadFile(uniqueId, file.buffer, file.mimetype);

        return uniqueId;
      }),
    );

    return await this.postRepository.save({
      content: body.content,
      user,
      mediaFiles,
    });
  }

  async edit(
    body: EditPostDto,
    files: Express.Multer.File[],
    id: string,
    currentUserId: string,
  ): Promise<PostEntity> {
    const post = await this.postRepository.findOneBy({ id });

    if (!post) throw new NotFoundException(`Post ${id} not found`);
    if (post.user.id !== currentUserId)
      throw new BadRequestException('No access to edit post of another user');

    const isFilesNumberExceeded =
      lodash.size(post.mediaFiles) -
        lodash.size(body.mediaFilesToDelete) +
        lodash.size(files) >
      filesLimit;

    if (isFilesNumberExceeded)
      throw new BadRequestException(
        `Maximum limit of ${filesLimit} files exceeded.`,
      );

    const isAllFilesBelongToPost = lodash.every(body.mediaFilesToDelete, (i) =>
      lodash.includes(post?.mediaFiles, i),
    );

    if (!isAllFilesBelongToPost)
      throw new BadRequestException(
        `Some deleting files not belong to this post`,
      );

    const mediaFiles = await Promise.all(
      files.map(async (file) => {
        const uniqueId = crypto.randomUUID();

        await this.s3Service.uploadFile(uniqueId, file.buffer, file.mimetype);

        return uniqueId;
      }),
    );

    const response = await Promise.all([
      this.postRepository.save({
        id,
        content: body.content,
        mediaFiles: lodash
          .difference(post?.mediaFiles, body.mediaFilesToDelete ?? [])
          .concat(mediaFiles),
      }),
      this.s3Service.deleteFiles(body.mediaFilesToDelete ?? []),
    ]);

    return response[0];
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
      order: { createdAt: 'DESC' },
      skip,
      take,
      relations: { user: true },
    });

    return posts.map(({ likedUserIds, ...post }) => ({
      ...post,
      likesCount: lodash.size(likedUserIds),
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
      likesCount: lodash.size(likedUserIds),
    }));
  }

  async delete(id: string, currentUserId: string): Promise<PostEntity> {
    const post = await this.postRepository.findOneBy({ id });

    if (!post) throw new NotFoundException(`Post ${id} not found`);
    if (post.user.id !== currentUserId)
      throw new BadRequestException('No access to delete post of another user');

    const response = await Promise.all([
      this.postRepository.save({ ...post, isDeleted: true }),
      this.s3Service.deleteFiles(post.mediaFiles),
    ]);

    return response[0];
  }

  async archive(id: string, currentUserId: string): Promise<PostEntity> {
    const post = await this.postRepository.findOneBy({ id });

    if (!post) throw new NotFoundException(`Post ${id} not found`);
    if (post.user.id !== currentUserId)
      throw new BadRequestException(
        'No access to archive post of another user',
      );

    return await this.postRepository.save({
      ...post,
      isArchived: !post.isArchived,
    });
  }
}
