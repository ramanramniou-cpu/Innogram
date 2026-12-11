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
  Unique,
} from 'typeorm';
import PostEntity from '@/posts/post.entity.js';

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

  @ManyToMany(() => PostEntity, (post) => post.likedByUsers)
  @JoinTable({
    name: 'user_liked_posts',
    joinColumn: { name: 'userId', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'postId', referencedColumnName: 'id' },
  })
  likedPosts: Relation<PostEntity[]>;

  @ManyToMany(() => UserEntity, (user) => user.followers)
  @JoinTable({
    name: 'user_followers',
    joinColumn: { name: 'user_id', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'follower_id', referencedColumnName: 'id' },
  })
  following: Relation<UserEntity[]>;

  @ManyToMany(() => UserEntity, (user) => user.following)
  followers: Relation<UserEntity[]>;

  @ManyToMany(() => UserEntity, (user) => user.receivedFollowRequests)
  @JoinTable({
    name: 'user_follow_requests',
    joinColumn: { name: 'sender_id', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'receiver_id', referencedColumnName: 'id' },
  })
  sentFollowRequests: Relation<UserEntity[]>;

  @ManyToMany(() => UserEntity, (user) => user.sentFollowRequests)
  receivedFollowRequests: Relation<UserEntity[]>;

  @CreateDateColumn({ type: 'timestamp' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamp' })
  updatedAt: Date;
}

export default UserEntity;
