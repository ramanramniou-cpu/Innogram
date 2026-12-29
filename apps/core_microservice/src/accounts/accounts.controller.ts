import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';

import { CreateAccountDto } from './dto/create-account.dto.js';

import { AccountsService } from './accounts.service.js';

@Controller('accounts')
export class AccountsController {
  constructor(private readonly accountsService: AccountsService) {}

  @Post()
  create(@Body() body: CreateAccountDto) {
    return this.accountsService.create(body);
  }

  @Patch('/:accountId/update-password')
  updatePassword(
    @Body('passwordHash') passwordHash: string,
    @Param('accountId', ParseUUIDPipe) accountId: string,
  ) {
    return this.accountsService.updatePassword(accountId, passwordHash);
  }

  @Get('/by-email')
  getByEmail(@Query('email') email: string) {
    return this.accountsService.getByEmail(email);
  }
}
