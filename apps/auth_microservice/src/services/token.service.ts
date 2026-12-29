import jwt from 'jsonwebtoken';
import crypto from 'node:crypto';

import { redis } from '@/config/infra.js';
import {
  AccessTokenPayload,
  AuthTokens,
  RefreshTokenPayload,
} from '@/types/auth.types.js';

import {
  ACCESS_SECRET,
  ACCESS_TTL_SECONDS,
  REFRESH_SECRET,
  REFRESH_TTL_SECONDS,
} from '@/constants/common.js';

export class TokenService {
  private getRedisKey(
    accountId: string,
    sessionId: string,
    email: string,
  ): string {
    return `refresh_token:${accountId}:${sessionId}:${email}`;
  }

  async generateTokens(account: AccessTokenPayload): Promise<AuthTokens> {
    const sessionId = crypto.randomUUID();

    const accessToken = jwt.sign(
      { accountId: account.accountId, email: account.email },
      ACCESS_SECRET,
      { expiresIn: ACCESS_TTL_SECONDS },
    );

    const refreshToken = jwt.sign(
      { accountId: account.accountId, sessionId, email: account.email },
      REFRESH_SECRET,
      { expiresIn: REFRESH_TTL_SECONDS },
    );

    const key = this.getRedisKey(account.accountId, sessionId, account.email);
    await redis.set(key, refreshToken, REFRESH_TTL_SECONDS);

    return { accessToken, refreshToken };
  }

  verifyAccessToken(token: string): AccessTokenPayload {
    return jwt.verify(token, ACCESS_SECRET) as AccessTokenPayload;
  }

  async verifyRefreshToken(token: string): Promise<RefreshTokenPayload> {
    const payload = jwt.verify(token, REFRESH_SECRET) as RefreshTokenPayload;
    const key = this.getRedisKey(
      payload.accountId,
      payload.sessionId,
      payload.email,
    );

    const storedToken = await redis.get<string>(key);
    if (!storedToken || storedToken !== token)
      throw new Error('Refresh token revoked or expired');

    return payload;
  }

  async revokeAllUserSessions(accountId: string): Promise<void> {
    const pattern = `refresh_token:${accountId}:*`;
    const keys = await redis.client.keys(pattern);

    console.log(keys);

    if (keys.length > 0) {
      await redis.client.del(...keys);
    }
  }

  async revokeSession({
    accountId,
    sessionId,
    email,
  }: {
    accountId: string;
    sessionId: string;
    email: string;
  }): Promise<void> {
    const key = this.getRedisKey(accountId, sessionId, email);
    await redis.del(key);
  }
}
