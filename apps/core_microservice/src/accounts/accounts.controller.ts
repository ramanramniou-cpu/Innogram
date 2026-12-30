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

//  TODO: add 'x-internal-api-key': process.env.INTERNAL_API_KEY
// It is used only from auth_microservice - so basic validationrules are there.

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
  getByEmail(@Query('email') email: string, @Query('noThrow') noThrow: string) {
    return this.accountsService.getByEmail(email, noThrow);
  }
}
