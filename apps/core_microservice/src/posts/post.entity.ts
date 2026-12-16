import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  ManyToMany,
  type Relation,
  RelationId,
  OneToMany,
} from 'typeorm';

import UserEntity from '../users/user.entity.js';
import CommentEntity from '../comments/comment.entity.js';

@Entity('posts')
class PostEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'text' })
  content: string;

  @Column({ type: 'boolean', default: false })
  isDeleted: boolean;

  @Column({ type: 'boolean', default: false })
  isArchived: boolean;

  @Column({ type: 'text', array: true, default: '{}' })
  mediaFiles: string[];

  @OneToMany(() => CommentEntity, (comment) => comment.post)
  comments: Relation<CommentEntity[]>;

  @ManyToOne(() => UserEntity, (user) => user.posts, { onDelete: 'CASCADE' })
  user: Relation<UserEntity>;

  @ManyToMany(() => UserEntity, (user) => user.likedPosts, {
    onDelete: 'CASCADE',
  })
  likedByUsers: Relation<UserEntity[]>;

  @RelationId((post: PostEntity) => post.likedByUsers)
  likedUserIds: string[];

  @CreateDateColumn({ type: 'timestamp' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamp' })
  updatedAt: Date;
}

export default PostEntity;
