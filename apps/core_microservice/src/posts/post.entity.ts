import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  // ManyToOne,
  // ManyToMany,
} from 'typeorm';
// import UserEntity from '../users/user.entity.js';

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

  // @ManyToOne(() => UserEntity, (user) => user.posts, { onDelete: 'CASCADE' })
  // userId: UserEntity;

  // @ManyToMany(() => UserEntity, (user) => user.likedPosts, {
  //   onDelete: 'CASCADE',
  // })
  // likedByUsers: UserEntity[];

  @CreateDateColumn({ type: 'timestamp' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamp' })
  updatedAt: Date;
}

export default PostEntity;
