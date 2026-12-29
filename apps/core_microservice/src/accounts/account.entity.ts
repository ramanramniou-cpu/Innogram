import {
  Entity,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  type Relation,
  OneToOne,
  JoinColumn,
  Column,
} from 'typeorm';

import UserEntity from '../users/user.entity.js';
import { AuthProvider } from './accounts.constants.js';

@Entity('accounts')
class AccountEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'text', unique: true })
  email: string;

  // TODO: add validation rules between passwordHash and provider ASA google auth is done
  @Column({ type: 'text', nullable: true })
  passwordHash: string | null;

  @Column({ type: 'uuid', unique: true })
  userId: string;

  @Column({ type: 'enum', enum: AuthProvider, default: AuthProvider.LOCAL })
  provider: AuthProvider;

  @Column({ type: 'text', nullable: true })
  providerId: string | null;

  @OneToOne(() => UserEntity, (user) => user.account, {
    cascade: ['insert'],
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'userId' })
  user: Relation<UserEntity>;

  @CreateDateColumn({ type: 'timestamp' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamp' })
  updatedAt: Date;
}

export default AccountEntity;
