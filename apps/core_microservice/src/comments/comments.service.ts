import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { PaginationDto } from '@/common/dto/pagination.dto.js';

import PostEntity from '@/posts/post.entity.js';
import UserEntity from '@/users/user.entity.js';

import CommentEntity from './comment.entity.js';
import { CreateCommentDto } from './dto/create-comment.dto.js';
import { EditCommentDto } from './dto/edit-comment.dto.js';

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

  // TODO: for `like/edit/delete` methods check if user has access to run them (ASA auth_microservice is done)

  // TODO: check other services to get rid of redundant relations and check with `.exists()`

  async create(body: CreateCommentDto): Promise<CommentEntity> {
    const { userId, postId, parentId } = body;

    const [user, post, comment] = await Promise.all([
      this.userRepository.findOne({ where: { id: userId } }),

      this.postRepository.findOne({
        where: { id: postId },
        relations: { user: true },
      }),
      parentId && this.commentRepository.findOneBy({ id: parentId }),
    ]);

    if (!user) throw new NotFoundException(`User ${userId} not found`);
    if (!post) throw new NotFoundException(`Post ${postId} not found`);

    const isPrivateAndNotAuthor =
      post.user.profile.isPrivate && post.user.id !== userId;

    if (isPrivateAndNotAuthor) {
      const isFollower = await this.userRepository.exists({
        where: { id: userId, following: { id: post.user.id } },
      });

      if (!isFollower) {
        throw new BadRequestException(
          'Not allowed to comment private post without following',
        );
      }
    }

    if (parentId) {
      if (!comment)
        throw new NotFoundException(`Comment ${parentId} not found`);

      if (comment.postId !== postId)
        throw new BadRequestException(
          'Parent comment does not belong to this post',
        );
    }

    const newComment = this.commentRepository.create(body);

    return await this.commentRepository.save(newComment);
  }

  async edit(
    commentId: string,
    { text }: EditCommentDto,
  ): Promise<CommentEntity> {
    const comment = await this.commentRepository.findOneBy({ id: commentId });

    if (!comment) throw new NotFoundException('Comment not found');
    if (comment.isDeleted) throw new BadRequestException('Comment is deleted');

    return await this.commentRepository.save({ ...comment, text });
  }

  async find(
    postId: string,
    { skip, take }: PaginationDto,
  ): Promise<Omit<CommentEntity, 'likedUserIds'>[]> {
    const post = await this.postRepository.findOneBy({ id: postId });

    if (!post) throw new NotFoundException(`Post ${postId} not found`);

    const comments = await this.commentRepository.find({
      where: { postId, isDeleted: false },
      order: { createdAt: 'DESC' },
      skip,
      take,
    });

    return comments.map(({ likedUserIds, ...comment }) => ({
      ...comment,
      likesCount: likedUserIds.length,
    }));
  }

  async delete(commentId: string): Promise<CommentEntity> {
    const comment = await this.commentRepository.findOneBy({ id: commentId });

    if (!comment) throw new NotFoundException('Comment not found');
    if (comment.isDeleted) throw new BadRequestException('Comment is deleted');

    return await this.commentRepository.save({
      ...comment,
      isDeleted: true,
    });
  }

  async like(commentId: string, userId: string): Promise<CommentEntity> {
    const [comment, user, isAlreadyLiked] = await Promise.all([
      this.commentRepository.findOne({ where: { id: commentId } }),
      this.userRepository.findOneBy({ id: userId }),
      this.commentRepository.exists({
        where: { id: commentId, likedByUsers: { id: userId } },
      }),
    ]);

    if (!comment) throw new NotFoundException('Comment not found');
    if (comment.isDeleted) throw new BadRequestException('Comment is deleted');

    if (!user) throw new NotFoundException('User not found');

    const relationQuery = this.commentRepository
      .createQueryBuilder()
      .relation(CommentEntity, 'likedByUsers')
      .of(commentId);

    await (isAlreadyLiked
      ? relationQuery.remove(userId)
      : relationQuery.add(userId));

    return comment;
  }
}
