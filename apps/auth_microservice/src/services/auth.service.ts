import bcrypt from 'bcryptjs';

import { rmq, googleOAuthClient } from '@/config/infra.js';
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
import { generateUniqueUsername } from '@/utils/common.js';

export class AuthService {
  constructor(
    private readonly coreClient = new CoreClient(),
    private readonly tokenService = new TokenService(),
  ) {}

  async signUp(
    dto: SignUpDto,
  ): Promise<{ accountId: string; tokens: AuthTokens }> {
    const { password, ...profileData } = dto;
    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

    const createdAccount = await this.coreClient.createAccount<
      Omit<SignUpDto, 'password'> & { passwordHash: string }
    >({
      ...profileData,
      passwordHash,
    });

    const tokens = await this.tokenService.generateTokens({
      accountId: createdAccount.id,
      email: createdAccount.email,
      userId: createdAccount.userId,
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

    if (!account.passwordHash)
      throw new Error('This account uses Google Sign-In');

    const isPasswordValid = await bcrypt.compare(
      dto.password,
      account.passwordHash,
    );

    if (!isPasswordValid) throw new Error('Invalid password');

    const tokens = await this.tokenService.generateTokens({
      accountId: account.id,
      email: account.email,
      userId: account.userId,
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

    if (!account.passwordHash)
      throw new Error('Password cannot be updated for Google accounts');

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
      userId: account.userId,
    });

    return { accountId, tokens };
  }

  async refresh(refreshToken: string): Promise<AuthTokens> {
    const payload = await this.tokenService.verifyRefreshToken(refreshToken);

    await this.tokenService.revokeSession(payload);

    return this.tokenService.generateTokens({
      accountId: payload.accountId,
      email: payload.email,
      userId: payload.userId,
    });
  }

  async signOut(refreshToken: string): Promise<void> {
    const payload = await this.tokenService.verifyRefreshToken(refreshToken);

    await this.tokenService.revokeSession(payload);
  }

  getGoogleAuthUrl(): string {
    return googleOAuthClient.generateAuthUrl({
      access_type: 'offline',
      scope: ['openid', 'email', 'profile'],
      prompt: 'select_account',
    });
  }

  async handleGoogleCallback(
    code: string,
  ): Promise<{ accountId: string; tokens: AuthTokens }> {
    const { tokens: googleTokens } = await googleOAuthClient.getToken(code);

    if (!googleTokens.id_token) throw new Error('Google ID token not returned');

    const ticket = await googleOAuthClient.verifyIdToken({
      idToken: googleTokens.id_token,
      audience: process.env.GOOGLE_CLIENT_ID,
    });

    const payload = ticket.getPayload();

    if (!payload?.email || !payload.email_verified)
      throw new Error('Invalid or unverified Google account');

    let account = await this.coreClient.findAccountByEmail(payload.email, true);

    if (!account) {
      account = await this.coreClient.createAccount<
        Omit<SignUpDto, 'password'> & { providerId: string }
      >({
        email: payload.email,
        providerId: payload.sub,
        username: generateUniqueUsername(payload),
      });

      await rmq.publish(ACCOUNT_REGISTERED_QUEUE, {
        accountId: account.id,
        email: account.email,
        username: account.username,
        createdAt: new Date().toISOString(),
      });
    }

    const tokens = await this.tokenService.generateTokens({
      accountId: account.id,
      email: account.email,
      userId: account.userId,
    });

    return { accountId: account.id, tokens };
  }
}
