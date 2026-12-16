import { IsUUID } from 'class-validator';
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  type Relation,
  RelationId,
  JoinColumn,
} from 'typeorm';

import UserEntity from '../users/user.entity.js';

export enum FollowRequestStatus {
  ACCEPTED = 'ACCEPTED',
  REJECTED = 'REJECTED',
  PENDING = 'PENDING',
  CANCELED = 'CANCELED',
}

@Entity('followRequests')
class FollowRequestEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => UserEntity, (user) => user.sentFollowRequests, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'followerId' })
  follower: Relation<UserEntity>;

  @IsUUID()
  @RelationId((request: FollowRequestEntity) => request.follower)
  followerId: string;

  @ManyToOne(() => UserEntity, (user) => user.receivedFollowRequests, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'followingId' })
  following: Relation<UserEntity>;

  @IsUUID()
  @RelationId((request: FollowRequestEntity) => request.following)
  followingId: string;

  @Column({
    type: 'enum',
    enum: FollowRequestStatus,
    default: FollowRequestStatus.PENDING,
  })
  status: FollowRequestStatus;

  @CreateDateColumn({ type: 'timestamp' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamp' })
  updatedAt: Date;
}

export default FollowRequestEntity;
