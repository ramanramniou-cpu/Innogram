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
} from 'typeorm';
import PostEntity from '@/posts/post.entity.js';
import CommentEntity from '@/comments/comment.entity.js';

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

  @Column({ type: 'text' })
  username: string;

  @OneToMany(() => PostEntity, (post) => post.userId)
  posts: Relation<PostEntity[]>;

  @Column(() => Profile)
  profile: Profile;

  @OneToMany(() => CommentEntity, (comment) => comment.user)
  comments: Relation<CommentEntity[]>;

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
  following: UserEntity[];

  @ManyToMany(() => UserEntity, (user) => user.following)
  followers: UserEntity[];

  @ManyToMany(() => UserEntity, (user) => user.receivedFollowRequests)
  @JoinTable({
    name: 'user_follow_requests',
    joinColumn: { name: 'sender_id', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'receiver_id', referencedColumnName: 'id' },
  })
  sentFollowRequests: UserEntity[];

  @ManyToMany(() => UserEntity, (user) => user.sentFollowRequests)
  receivedFollowRequests: UserEntity[];

  @CreateDateColumn({ type: 'timestamp' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamp' })
  updatedAt: Date;
}

export default UserEntity;
