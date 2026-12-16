import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import _ from 'lodash';

import PostEntity from '@/posts/post.entity.js';

import { CreateUserDto } from './dto/create-user.dto.js';
import { EditUserDto } from './dto/edit-user.dto.js';

import UserEntity from './user.entity.js';
import { PaginationDto } from './dto/pagination.dto.js';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(PostEntity)
    private readonly postRepository: Repository<PostEntity>,
    @InjectRepository(UserEntity)
    private readonly userRepository: Repository<UserEntity>,
  ) {}

  async create(body: CreateUserDto): Promise<UserEntity> {
    return await this.userRepository.save({
      username: body.username,
    });
  }

  async edit(userId: string, body: EditUserDto): Promise<UserEntity> {
    const user = await this.userRepository.findOneBy({ id: userId });

    if (!user) throw new NotFoundException(`User ${userId} not found`);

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

    const isAlreadyLiked = _.some(user.likedPosts, (i) => i.id === postId);

    return await this.userRepository.save({
      ...user,
      likedPosts: isAlreadyLiked
        ? _.filter(user.likedPosts, (i) => i.id !== postId)
        : _.concat(user.likedPosts, post),
    });
  }

  async follow(followerId: string, followingId: string): Promise<UserEntity> {
    if (followerId === followingId)
      throw new BadRequestException(`User cannot follow himself`);

    const [followerUser, followingUser] = await Promise.all([
      this.userRepository.findOne({
        where: { id: followerId },
        relations: { following: true, sentFollowRequests: true },
      }),
      this.userRepository.findOne({ where: { id: followingId } }),
    ]);

    if (!followerUser || !followingUser)
      throw new NotFoundException(`User  not found`);

    const isAlreadyFollowing = _.some(
      followerUser.following,
      (i) => i.id === followingId,
    );

    if (!isAlreadyFollowing && followingUser.profile.isPrivate) {
      const isAlreadySentFollowRequest = _.some(
        followerUser.sentFollowRequests,
        (i) => i.id === followingId,
      );

      return await this.userRepository.save({
        ...followerUser,
        sentFollowRequests: isAlreadySentFollowRequest
          ? _.filter(
              followerUser.sentFollowRequests,
              (i) => i.id !== followingId,
            )
          : _.concat(followerUser.sentFollowRequests, followingUser),
      });
    }

    return await this.userRepository.save({
      ...followerUser,
      following: isAlreadyFollowing
        ? _.filter(followerUser.following, (i) => i.id !== followingId)
        : _.concat(followerUser.following, followingUser),
    });
  }

  async unfollowUser(
    targetUserId: string,
    followerId: string,
  ): Promise<UserEntity> {
    if (targetUserId === followerId)
      throw new BadRequestException(`User cannot unfollow himself`);

    const [targetUser, followerUser] = await Promise.all([
      this.userRepository.findOne({
        where: { id: targetUserId },
        relations: { followers: true, receivedFollowRequests: true },
      }),
      this.userRepository.findOne({ where: { id: followerId } }),
    ]);

    if (!targetUser || !followerUser)
      throw new NotFoundException(`User  not found`);

    const isAlreadySentFollowRequest = _.some(
      targetUser.receivedFollowRequests,
      (i) => i.id === followerId,
    );

    if (isAlreadySentFollowRequest) {
      return await this.userRepository.save({
        ...targetUser,
        receivedFollowRequests: _.filter(
          targetUser.receivedFollowRequests,
          (i) => i.id !== followerId,
        ),
      });
    }

    const isAlreadyFollower = _.some(
      targetUser.followers,
      (i) => i.id === followerId,
    );

    if (!isAlreadyFollower) {
      throw new BadRequestException(
        `User ${followerId} is not a follower of user ${targetUserId}`,
      );
    }

    return await this.userRepository.save({
      ...targetUser,
      followers: _.filter(targetUser.followers, (i) => i.id !== followerId),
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

  async findSentFollowRequests({
    userId,
    skip = 0,
    take = 100,
  }: PaginationDto & { userId: string }): Promise<UserEntity[]> {
    const user = await this.userRepository.findOneBy({ id: userId });

    if (!user) throw new NotFoundException(`User ${userId} not found`);

    return await this.userRepository
      .createQueryBuilder('user')
      .innerJoin('user.receivedFollowRequests', 'sentFollowReqs')
      .where('sentFollowReqs.id = :userId', { userId })
      .orderBy('user.updatedAt', 'DESC')
      .take(take)
      .skip(skip)
      .getMany();
  }

  async findReceivedFollowRequests({
    userId,
    skip = 0,
    take = 100,
  }: PaginationDto & { userId: string }): Promise<UserEntity[]> {
    const user = await this.userRepository.findOneBy({ id: userId });

    if (!user) throw new NotFoundException(`User ${userId} not found`);

    return await this.userRepository
      .createQueryBuilder('user')
      .innerJoin('user.sentFollowRequests', 'revievedFollowReqs')
      .where('revievedFollowReqs.id = :userId', { userId })
      .orderBy('user.updatedAt', 'DESC')
      .take(take)
      .skip(skip)
      .getMany();
  }

  async acceptFollowingUser(
    userId: string,
    followingId: string,
  ): Promise<UserEntity> {
    const [user, followingUser] = await Promise.all([
      this.userRepository.findOne({
        where: { id: userId },
        relations: { receivedFollowRequests: true, followers: true },
      }),
      this.userRepository.findOne({ where: { id: followingId } }),
    ]);

    if (!user || !followingUser) throw new NotFoundException(`User  not found`);

    const isFollowingUserInReceivedFollowRequests = _.some(
      user.receivedFollowRequests,
      (i) => i.id === followingId,
    );

    if (!isFollowingUserInReceivedFollowRequests)
      throw new BadRequestException(
        `User ${followingId} has not sent a follow request to user ${userId}`,
      );

    return this.userRepository.save({
      ...user,
      receivedFollowRequests: _.filter(
        user.receivedFollowRequests,
        (i) => i.id !== followingId,
      ),
      followers: _.concat(user.followers, followingUser),
    });
  }
}
