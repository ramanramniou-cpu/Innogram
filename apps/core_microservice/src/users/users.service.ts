import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import lodash from 'lodash';

import PostEntity from '@/posts/post.entity.js';

import { CreateUserDto } from './dto/create-user.dto.js';
import { EditUserDto } from './dto/edit-user.dto.js';

import UserEntity from './user.entity.js';
import { PaginationDto } from './dto/pagination.dto.js';
import FollowRequestEntity from '@/followRequests/followRequest.entity.js';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(PostEntity)
    private readonly postRepository: Repository<PostEntity>,
    @InjectRepository(FollowRequestEntity)
    private readonly followRequestRepository: Repository<FollowRequestEntity>,
    @InjectRepository(UserEntity)
    private readonly userRepository: Repository<UserEntity>,
  ) {}

  async create(body: CreateUserDto): Promise<UserEntity> {
    const { username } = body;

    const isUsernameExists = await this.userRepository.findOne({
      where: { username },
    });

    if (isUsernameExists)
      throw new ConflictException('Username is already taken');

    return await this.userRepository.save({ username });
  }

  async edit(userId: string, body: EditUserDto): Promise<UserEntity> {
    const user = await this.userRepository.findOneBy({ id: userId });

    if (!user) throw new NotFoundException(`User ${userId} not found`);

    const isUsernameChanged = body.username !== user.username;

    if (isUsernameChanged) {
      const isUsernameExists = await this.userRepository.findOne({
        where: { username: body.username },
      });

      if (isUsernameExists)
        throw new ConflictException('Username is already taken');
    }

    return await this.userRepository.save({
      ...user,
      username: body.username,
      profile: body.profile,
    });
  }

  async like(userId: string, postId: string): Promise<UserEntity> {
    const [user, post] = await Promise.all([
      this.userRepository.findOne({
        where: { id: userId },
        relations: { likedPosts: true },
      }),
      this.postRepository.findOneBy({ id: postId }),
    ]);

    if (!user) throw new NotFoundException(`User ${userId} not found`);
    if (!post) throw new NotFoundException(`Post ${postId} not found`);

    const isAlreadyLiked = lodash.some(user.likedPosts, (i) => i.id === postId);

    return await this.userRepository.save({
      ...user,
      likedPosts: isAlreadyLiked
        ? lodash.filter(user.likedPosts, (i) => i.id !== postId)
        : lodash.concat(user.likedPosts, post),
    });
  }

  async follow(followerId: string, followingId: string): Promise<UserEntity> {
    if (followerId === followingId)
      throw new BadRequestException(`Follower and following must be different`);

    const [followerUser, followingUser] = await Promise.all([
      this.userRepository.findOne({
        where: { id: followerId },
        relations: { following: true, sentFollowRequests: true },
      }),
      this.userRepository.findOne({ where: { id: followingId } }),
    ]);

    if (!followerUser || !followingUser)
      throw new NotFoundException(`User not found`);

    const isAlreadyFollowing = lodash.some(
      followerUser.following,
      (i) => i.id === followingId,
    );

    if (isAlreadyFollowing)
      throw new BadRequestException(
        `User ${followerId} is already follower of ${followingId}`,
      );

    if (followingUser.profile.isPrivate)
      throw new BadRequestException(`Cannot follow private account`);

    return await this.userRepository.save({
      ...followerUser,
      following: lodash.concat(followerUser.following, followingUser),
    });
  }

  async removeFollower(
    targetUserId: string,
    followerId: string,
  ): Promise<UserEntity> {
    if (targetUserId === followerId)
      throw new BadRequestException(`Follower and following must be different`);

    const [targetUser, followerUser] = await Promise.all([
      this.userRepository.findOne({
        where: { id: targetUserId },
        relations: { followers: true, receivedFollowRequests: true },
      }),
      this.userRepository.findOne({ where: { id: followerId } }),
    ]);

    if (!targetUser || !followerUser)
      throw new NotFoundException(`User not found`);

    const isAlreadyFollower = lodash.some(
      targetUser.followers,
      (i) => i.id === followerId,
    );

    if (!isAlreadyFollower)
      throw new BadRequestException(
        `User ${followerId} is not a follower of user ${targetUserId}`,
      );

    return await this.userRepository.save({
      ...targetUser,
      followers: lodash.filter(
        targetUser.followers,
        (i) => i.id !== followerId,
      ),
    });
  }

  async find({ skip = 0, take = 10 }: PaginationDto): Promise<UserEntity[]> {
    return await this.userRepository.find({
      order: { updatedAt: 'DESC' },
      skip,
      take,
      // TODO: remove relations later, because it can be heavy for big data
      relations: {
        posts: true,
        likedPosts: true,
        followers: true,
        following: true,
        sentFollowRequests: true,
        receivedFollowRequests: true,
        comments: true,
      },
    });
  }

  async findFollowers({
    userId,
    skip = 0,
    take = 100,
  }: PaginationDto & { userId: string }): Promise<UserEntity[]> {
    const user = await this.userRepository.findOneBy({ id: userId });

    if (!user) throw new NotFoundException(`User ${userId} not found`);

    return await this.userRepository
      .createQueryBuilder('follower')
      .innerJoin('follower.following', 'followedUser')
      .where('followedUser.id = :userId', { userId })
      .orderBy('follower.updatedAt', 'DESC')
      .take(take)
      .skip(skip)
      .getMany();
  }

  async findFollowings({
    userId,
    skip = 0,
    take = 100,
  }: PaginationDto & { userId: string }): Promise<UserEntity[]> {
    const user = await this.userRepository.findOneBy({ id: userId });

    if (!user) throw new NotFoundException(`User ${userId} not found`);

    return await this.userRepository
      .createQueryBuilder('following')
      .innerJoin('following.followers', 'follower')
      .where('follower.id = :userId', { userId })
      .orderBy('following.updatedAt', 'DESC')
      .take(take)
      .skip(skip)
      .getMany();
  }
}
