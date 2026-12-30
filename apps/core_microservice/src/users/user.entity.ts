import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
  ManyToMany,
  JoinTable,
  type Relation,
  OneToOne,
} from 'typeorm';

import PostEntity from '../posts/post.entity.js';
import FollowRequestEntity from '../followRequests/followRequest.entity.js';
import CommentEntity from '../comments/comment.entity.js';
import AccountEntity from '../accounts/account.entity.js';

class Profile {
  @Column({ type: 'text', nullable: true })
  firstName: string;

  @Column({ type: 'text', nullable: true })
  lastName: string;

  @Column({ type: 'boolean', default: false })
  isPrivate: boolean;

  @Column({ type: 'text', nullable: true })
  bio: string;

  @Column({ type: 'text', nullable: true })
  avatar: string;
}

// TODO: mentions

@Entity('users')
class UserEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'text', unique: true })
  username: string;

  @OneToMany(() => PostEntity, (post) => post.user)
  posts: Relation<PostEntity[]>;

  @Column(() => Profile)
  profile: Profile;

  @OneToOne(() => AccountEntity, (account) => account.user)
  account: Relation<AccountEntity>;

  @OneToMany(() => CommentEntity, (comment) => comment.user)
  comments: Relation<CommentEntity[]>;

  @ManyToMany(() => PostEntity, (post) => post.likedByUsers)
  @JoinTable({
    name: 'user_liked_posts',
    joinColumn: { name: 'user_id', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'post_id', referencedColumnName: 'id' },
  })
  likedPosts: Relation<PostEntity[]>;

  @ManyToMany(() => CommentEntity, (comment) => comment.likedByUsers)
  @JoinTable({
    name: 'user_liked_comments',
    joinColumn: { name: 'user_id', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'comment_id', referencedColumnName: 'id' },
  })
  likedComments: Relation<CommentEntity[]>;

  @ManyToMany(() => UserEntity, (user) => user.followers)
  @JoinTable({
    name: 'user_followers',
    joinColumn: { name: 'user_id', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'follower_id', referencedColumnName: 'id' },
  })
  following: Relation<UserEntity[]>;

  @ManyToMany(() => UserEntity, (user) => user.following)
  followers: Relation<UserEntity[]>;

  @OneToMany(
    () => FollowRequestEntity,
    (followRequest) => followRequest.follower,
  )
  sentFollowRequests: Relation<FollowRequestEntity[]>;

  @OneToMany(
    () => FollowRequestEntity,
    (followRequest) => followRequest.following,
  )
  receivedFollowRequests: Relation<FollowRequestEntity[]>;

  @CreateDateColumn({ type: 'timestamp' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamp' })
  updatedAt: Date;
}

export default UserEntity;
