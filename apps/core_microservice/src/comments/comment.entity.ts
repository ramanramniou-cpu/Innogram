import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToMany,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  RelationId,
  UpdateDateColumn,
  type Relation,
} from 'typeorm';

import UserEntity from '../users/user.entity.js';
import PostEntity from '../posts/post.entity.js';

@Index(['postId', 'isDeleted', 'createdAt'])
@Entity('comments')
class CommentEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'text' })
  text: string;

  @ManyToOne(() => UserEntity, (user) => user.comments, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user: Relation<UserEntity>;

  @Column({ type: 'uuid' })
  userId: string;

  @ManyToOne(() => PostEntity, (post) => post.comments, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'postId' })
  post: Relation<PostEntity>;

  @Column({ type: 'uuid' })
  postId: string;

  @Column({ type: 'boolean', default: false })
  isDeleted: boolean;

  @ManyToOne(() => CommentEntity, (comment) => comment.replies, {
    onDelete: 'CASCADE',
    nullable: true,
  })
  @JoinColumn({ name: 'parentId' })
  parent: Relation<CommentEntity> | null;

  @Column({ type: 'uuid', nullable: true })
  parentId?: string | null;

  @OneToMany(() => CommentEntity, (comment) => comment.parent)
  replies: Relation<CommentEntity[]>;

  @ManyToMany(() => UserEntity, (user) => user.likedComments, {
    onDelete: 'CASCADE',
  })
  likedByUsers: Relation<UserEntity[]>;

  @RelationId((comment: CommentEntity) => comment.likedByUsers)
  likedUserIds: string[];

  @CreateDateColumn({ type: 'timestamp' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamp' })
  updatedAt: Date;
}

export default CommentEntity;
