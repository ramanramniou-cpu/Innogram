import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import _ from 'lodash';

import UserEntity from '@/users/user.entity.js';

import FollowRequestEntity, {
  FollowRequestStatus,
} from './followRequest.entity.js';
import { PaginationDto } from './dto/pagination.dto.js';

@Injectable()
export class FollowRequestsService {
  constructor(
    @InjectRepository(FollowRequestEntity)
    private readonly followRequestRepository: Repository<FollowRequestEntity>,
    @InjectRepository(UserEntity)
    private readonly userRepository: Repository<UserEntity>,
  ) {}

  async getSentFollowRequests(
    followerId: string,
    { skip, take }: PaginationDto,
  ): Promise<FollowRequestEntity[]> {
    const follower = this.userRepository.findOneBy({ id: followerId });

    if (!follower) throw new NotFoundException('User not found');

    return this.followRequestRepository.find({
      where: {
        follower: { id: followerId },
      },
      skip,
      take,
    });
  }

  async getReceivedFollowRequests(
    followingId: string,
    { skip, take }: PaginationDto,
  ): Promise<FollowRequestEntity[]> {
    const follower = this.userRepository.findOneBy({ id: followingId });

    if (!follower) throw new NotFoundException('User not found');

    return this.followRequestRepository.find({
      where: {
        following: { id: followingId },
      },
      skip,
      take,
    });
  }

  async changeRequestStatus(
    requestId: string,
    status: FollowRequestStatus,
  ): Promise<FollowRequestEntity> {
    const request = await this.followRequestRepository.findOne({
      where: { id: requestId },
    });

    if (!request) throw new NotFoundException(`Request was not found`);

    if (request.status !== FollowRequestStatus.PENDING)
      throw new BadRequestException('Status must be `PENDING` to change');

    return await this.followRequestRepository.save({ ...request, status });
  }

  async requestFollowing(
    followerId: string,
    followingId: string,
  ): Promise<FollowRequestEntity> {
    const [follower, following] = await Promise.all([
      this.userRepository.findOne({
        where: { id: followerId },
        relations: { sentFollowRequests: true, following: true },
      }),
      this.userRepository.findOneBy({ id: followingId }),
    ]);

    if (!follower || !following) throw new NotFoundException('User not found');

    const isRequestAlreadySent = _.some(
      follower.sentFollowRequests,
      (i) =>
        i.followingId === followingId &&
        i.status === FollowRequestStatus.PENDING,
    );

    if (isRequestAlreadySent)
      throw new BadRequestException('Request was already sent');

    if (!following.profile.isPrivate)
      throw new BadRequestException(
        `Only private user can be requested to follow`,
      );

    const isAlreadyFollowed = _.some(
      follower.following,
      (i) => i.id === followingId,
    );

    if (isAlreadyFollowed)
      throw new BadRequestException('User is already followed');

    return await this.followRequestRepository.save({
      follower: { id: followerId },
      following: { id: followingId },
    });
  }

  async acceptFollowRequest(requestId: string): Promise<unknown[]> {
    const request = await this.followRequestRepository.findOne({
      where: { id: requestId },
    });

    if (!request) throw new NotFoundException(`Request was not found`);

    if (request.status !== FollowRequestStatus.PENDING)
      throw new BadRequestException('Status must be `PENDING` to change');

    const [follower, following] = await Promise.all([
      this.userRepository.findOne({
        where: { id: request.followerId },
        relations: { following: true },
      }),
      this.userRepository.findOneBy({ id: request.followingId }),
    ]);

    if (!follower || !following) throw new NotFoundException('User not found');

    return Promise.all([
      this.followRequestRepository.save({
        ...request,
        status: FollowRequestStatus.ACCEPTED,
      }),
      this.userRepository.save({
        ...follower,
        following: [...follower.following, following],
      }),
    ]);
  }
}
