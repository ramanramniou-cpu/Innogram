import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import PostEntity from '@/posts/post.entity.js';
import UserEntity from '@/users/user.entity.js';

import CommentEntity from './comment.entity.js';
import { CreateCommentDto } from './dto/create-comment.dto.js';
import { PaginationDto } from './dto/pagination.dto.js';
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

  async create(body: CreateCommentDto): Promise<CommentEntity> {
    const { userId, postId, parentId } = body;

    const [user, post, comment] = await Promise.all([
      this.userRepository.findOne({
        where: { id: userId },
        relations: { following: true },
      }),
      this.postRepository.findOne({
        where: { id: postId },
        relations: { user: true },
      }),
      parentId && this.commentRepository.findOneBy({ id: parentId }),
    ]);

    if (!user) throw new NotFoundException(`User ${userId} not found`);
    if (!post) throw new NotFoundException(`Post ${postId} not found`);

    const isAllowedIfPrivate =
      !post.user.profile.isPrivate ||
      post.user.id === user.id ||
      user.following.some((i) => i.id === post.user.id);

    if (!isAllowedIfPrivate)
      throw new BadRequestException(
        'Not allowed to comment private post without following',
      );

    if (parentId) {
      if (!comment)
        throw new NotFoundException(`Comment ${parentId} not found`);

      if (comment.postId !== postId) {
        throw new BadRequestException(
          'Parent comment does not belong to this post',
        );
      }
    }

    const newComment = this.commentRepository.create(body);

    return await this.commentRepository.save(newComment);
  }

  async edit(commentId: string, body: EditCommentDto): Promise<CommentEntity> {
    const comment = await this.commentRepository.findOneBy({ id: commentId });

    if (!comment) throw new NotFoundException('Comment not found');
    if (comment.isDeleted) throw new BadRequestException('Comment is deleted');

    return await this.commentRepository.save({
      ...comment,
      text: body.text,
    });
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
    const [comment, user] = await Promise.all([
      this.commentRepository.findOne({
        where: { id: commentId },
        relations: { likedByUsers: true },
      }),
      this.userRepository.findOneBy({ id: userId }),
    ]);

    if (!comment) throw new NotFoundException('Comment not found');
    if (comment.isDeleted) throw new BadRequestException('Comment is deleted');

    if (!user) throw new NotFoundException('User not found');

    const isAlreadyLiked = comment.likedByUsers.some((i) => i.id === userId);

    return await this.commentRepository.save({
      ...comment,
      likedByUsers: isAlreadyLiked
        ? comment.likedByUsers.filter((i) => i.id !== userId)
        : [...comment.likedByUsers, user],
    });
  }
}
