import bcrypt from 'bcryptjs';

import { rmq } from '@/config/infra.js';
import { CoreClient } from '@/clients/core.client.js';

import {
  AccessTokenPayload,
  AuthTokens,
  SignInDto,
  SignUpDto,
  UpdatePasswordDto,
} from '../types/auth.types.js';
import { ACCOUNT_REGISTERED_QUEUE, SALT_ROUNDS } from '../constants/common.js';

import { TokenService } from './token.service.js';

// TODO: google auth
// TODO: auth guard for code_micros.

export class AuthService {
  constructor(
    private readonly coreClient = new CoreClient(),
    private readonly tokenService = new TokenService(),
  ) {}

  async signUp(
    dto: SignUpDto,
  ): Promise<{ accountId: string; tokens: AuthTokens }> {
    const passwordHash = await bcrypt.hash(dto.password, SALT_ROUNDS);
    const { password: __password, ...profileData } = dto;

    const createdAccount = await this.coreClient.createAccount({
      ...profileData,
      passwordHash,
    });

    const tokens = await this.tokenService.generateTokens({
      accountId: createdAccount.id,
      email: createdAccount.email,
    });

    await rmq.publish(ACCOUNT_REGISTERED_QUEUE, {
      accountId: createdAccount.id,
      email: createdAccount.email,
      username: createdAccount.username,
      createdAt: new Date().toISOString(),
    });

    return { accountId: createdAccount.id, tokens };
  }

  async signIn(
    dto: SignInDto,
  ): Promise<{ accountId: string; tokens: AuthTokens }> {
    const account = await this.coreClient.findAccountByEmail(dto.email);

    const isPasswordValid = await bcrypt.compare(
      dto.password,
      account.passwordHash,
    );

    if (!isPasswordValid) throw new Error('Invalid password');

    const tokens = await this.tokenService.generateTokens({
      accountId: account.id,
      email: account.email,
    });

    return { accountId: account.id, tokens };
  }

  async updatePassword(
    dto: UpdatePasswordDto,
    { accountId, email }: AccessTokenPayload,
  ): Promise<{ accountId: string; tokens: AuthTokens }> {
    if (dto.oldPassword === dto.newPassword)
      throw new Error('Passwords must be different');

    const account = await this.coreClient.findAccountByEmail(email);

    const isOldPasswordValid = await bcrypt.compare(
      dto.oldPassword,
      account.passwordHash,
    );

    if (!isOldPasswordValid) throw new Error('Old password is invalid');

    const newPasswordHash = await bcrypt.hash(dto.newPassword, SALT_ROUNDS);

    await this.coreClient.updatePassword(accountId, newPasswordHash);
    await this.tokenService.revokeAllUserSessions(accountId);

    const tokens = await this.tokenService.generateTokens({
      accountId: account.id,
      email: account.email,
    });

    return { accountId, tokens };
  }

  async refresh(refreshToken: string): Promise<AuthTokens> {
    const payload = await this.tokenService.verifyRefreshToken(refreshToken);

    await this.tokenService.revokeSession(payload);

    return this.tokenService.generateTokens({
      accountId: payload.accountId,
      email: payload.email,
    });
  }

  async signOut(refreshToken: string): Promise<void> {
    const payload = await this.tokenService.verifyRefreshToken(refreshToken);

    await this.tokenService.revokeSession(payload);
  }
}
