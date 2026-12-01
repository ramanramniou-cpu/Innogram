import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
} from 'typeorm';

@Entity('posts') // Maps this class to a database table named 'posts'
class PostEntity {
  @PrimaryGeneratedColumn() // Automatically generates an auto-incrementing ID
  id: number;

  @Column({ type: 'varchar', length: 255 }) // Creates a string column
  title: string;

  @Column({ type: 'text' }) // Creates a text column for longer content
  content: string;
}

export default PostEntity;
