import { NextFunction, Request, Response } from 'express';

import { AccessTokenPayload } from '@innogram/shared';
import { TokenService } from '@/services/token.service.js';

declare module 'express' {
  interface Request {
    account?: AccessTokenPayload;
  }
}

const tokenService = new TokenService();

export const authGuard = (
  req: Request,
  res: Response,
  next: NextFunction,
): void => {
  const token = tokenService.extractTokenFromHeader(req.headers.authorization);

  if (!token) {
    res.status(401).json({ message: 'Unauthorized' });
    return;
  }

  try {
    req.account = tokenService.verifyAccessToken(token);
    next();
  } catch {
    res.status(401).json({ message: 'Invalid or expired access token' });
  }
};
