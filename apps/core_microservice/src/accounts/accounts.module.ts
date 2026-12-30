import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import UserEntity from '@/users/user.entity.js';

import { AccountsService } from './accounts.service.js';
import { AccountsController } from './accounts.controller.js';
import AccountEntity from './account.entity.js';

@Module({
  imports: [TypeOrmModule.forFeature([AccountEntity, UserEntity])],
  controllers: [AccountsController],
  providers: [AccountsService],
  exports: [AccountsService],
})
export class AccountsModule {}
