import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import _ from 'lodash';

// import UserEntity from '@/users/user.entity.js';
import { S3Service } from '@/common/services/s3.service.js';

import { CreatePostDto } from './dto/create-post.dto.js';
import { EditPostDto } from './dto/edit-post.dto.js';

import PostEntity from './post.entity.js';
import { filesLimit } from './posts.constants.js';

@Injectable()
export class PostsService {
  constructor(
    // @InjectRepository(UserEntity)
    // private readonly userRepository: Repository<UserEntity>,
    @InjectRepository(PostEntity)
    private readonly postRepository: Repository<PostEntity>,
    private readonly s3Service: S3Service,
  ) {}

  async create(
    body: CreatePostDto,
    files: Express.Multer.File[],
  ): Promise<PostEntity> {
    // const user = await this.userRepository.findOneBy({ id: body.userId });

    // if (!user) throw new NotFoundException(`User ${body.userId} not found`);

    const mediaFiles = await Promise.all(
      files.map(async (file) => {
        const uniqueId = crypto.randomUUID();

        await this.s3Service.uploadFile(uniqueId, file.buffer, file.mimetype);

        return uniqueId;
      }),
    );

    return await this.postRepository.save({
      content: body.content,
      // userId: user,
      mediaFiles,
    });
  }

  async edit(
    body: EditPostDto,
    files: Express.Multer.File[],
    id: string,
  ): Promise<PostEntity> {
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

    return await this.postRepository.save({
      id,
      content: body.content,
      mediaFiles: _.difference(
        post?.mediaFiles,
        body.mediaFilesToDelete ?? [],
      ).concat(mediaFiles),
    });
  }

  async find({ skip = 0, take = 10 }): Promise<PostEntity[]> {
    return await this.postRepository.find({
      order: { updatedAt: 'DESC' },
      skip,
      take,
    });
  }

  async delete(id: string): Promise<PostEntity> {
    const post = await this.postRepository.findOneBy({ id });

    if (!post) throw new NotFoundException(`Post ${id} not found`);

    return await this.postRepository.save({
      ...post,
      isDeleted: !post.isDeleted,
    });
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
