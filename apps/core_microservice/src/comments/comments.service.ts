import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import PostEntity from '@/posts/post.entity.js';
import UserEntity from '@/users/user.entity.js';

import CommentEntity from './comment.entity.js';
import { CreateCommentDto } from './dto/create-comment.dto.js';
import { PaginationDto } from './dto/pagination.dto.js';

@Injectable()
export class CommentsService {
  constructor(
    @InjectRepository(UserEntity)
    private readonly userRepository: Repository<UserEntity>,
    @InjectRepository(PostEntity)
    private readonly postRepository: Repository<PostEntity>,
    @InjectRepository(CommentEntity)
    private readonly commentRepository: Repository<CommentEntity>,
  ) {}

  async find(
    postId: string,
    { skip, take }: PaginationDto,
  ): Promise<CommentEntity[]> {
    return await this.commentRepository.find({ where: { postId }, skip, take });
  }

  async delete() {}

  async edit() {}

  async like() {}

  async create(body: CreateCommentDto): Promise<CommentEntity> {
    const { userId, postId, parentId } = body;

    const [user, post, comment] = await Promise.all([
      this.userRepository.findOneBy({ id: userId }),
      this.postRepository.findOneBy({ id: postId }),
      parentId && this.commentRepository.findOneBy({ id: parentId }),
    ]);

    if (!user) throw new NotFoundException(`User ${userId} not found`);
    if (!post) throw new NotFoundException(`Post ${postId} not found`);
    if (parentId && !comment)
      throw new NotFoundException(`Comment ${parentId} not found`);

    return await this.commentRepository.save(body);
  }
}
