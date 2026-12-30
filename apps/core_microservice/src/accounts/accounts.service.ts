import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import UserEntity from '@/users/user.entity.js';

import { CreateAccountDto } from './dto/create-account.dto.js';

import AccountEntity from './account.entity.js';
import { AuthProvider } from './accounts.constants.js';

@Injectable()
export class AccountsService {
  constructor(
    @InjectRepository(UserEntity)
    private readonly userRepository: Repository<UserEntity>,
    @InjectRepository(AccountEntity)
    private readonly accountRepository: Repository<AccountEntity>,
  ) {}

  async create(body: CreateAccountDto): Promise<AccountEntity> {
    const withProvider = !!body.providerId;

    const [isEmailExists, isUsernameExists] = await Promise.all([
      this.accountRepository.existsBy({ email: body.email }),
      this.userRepository.existsBy({ username: body.username }),
    ]);

    if (isEmailExists) throw new ConflictException('Email is already taken');
    if (isUsernameExists)
      throw new ConflictException('Username is already taken');

    if (!withProvider && !body.passwordHash)
      throw new BadRequestException('Provide password for this auth type');

    const newAccount = await this.accountRepository.create({
      email: body.email,
      ...(withProvider
        ? { provider: AuthProvider.GOOGLE, providerId: body.providerId }
        : { passwordHash: body.passwordHash }),
      user: {
        username: body.username,
      },
    });

    return this.accountRepository.save(newAccount);
  }

  async getByEmail(
    email: string,
    noThrow: string,
  ): Promise<AccountEntity | null> {
    const account = await this.accountRepository.findOneBy({ email });

    if (!account && !noThrow) throw new NotFoundException('Account not found');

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
