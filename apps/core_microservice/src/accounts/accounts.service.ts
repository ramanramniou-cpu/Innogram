import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { CreateAccountDto } from './dto/create-account.dto.js';

import UserEntity from '../users/user.entity.js';
import AccountEntity from './account.entity.js';

@Injectable()
export class AccountsService {
  constructor(
    @InjectRepository(UserEntity)
    private readonly userRepository: Repository<UserEntity>,
    @InjectRepository(AccountEntity)
    private readonly accountRepository: Repository<AccountEntity>,
  ) {}

  async create(body: CreateAccountDto): Promise<AccountEntity> {
    const [isEmailExists, isUsernameExists] = await Promise.all([
      this.accountRepository.existsBy({ email: body.email }),
      this.userRepository.existsBy({ username: body.username }),
    ]);

    if (isEmailExists) throw new ConflictException('Email is already taken');
    if (isUsernameExists)
      throw new ConflictException('Username is already taken');

    const newAccount = await this.accountRepository.create({
      ...body,
      user: {
        username: body.username,
      },
    });

    return this.accountRepository.save(newAccount);
  }

  async getByEmail(email: string): Promise<AccountEntity> {
    const account = await this.accountRepository.findOneBy({ email });

    if (!account) throw new NotFoundException('Account not found');

    return account;
  }

  async updatePassword(id: string, passwordHash: string): Promise<void> {
    const result = await this.accountRepository.update(
      { id },
      { passwordHash },
    );

    if (!result.affected) throw new NotFoundException('Account not found');
  }
}
