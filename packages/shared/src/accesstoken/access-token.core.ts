import jwt from 'jsonwebtoken';

export interface AccessTokenPayload {
  accountId: string;
  userId: string;
  email: string;
}

export class AccessTokenCore {
  constructor(protected readonly accessSecret: string) {}

  verifyAccessToken(token: string): AccessTokenPayload {
    return jwt.verify(token, this.accessSecret) as AccessTokenPayload;
  }

  extractTokenFromHeader(authorizationHeader?: string): string | undefined {
    const [type, token] = authorizationHeader?.split(' ') ?? [];
    return type === 'Bearer' ? token : undefined;
  }
}
