import { NextFunction, Request, Response } from 'express';

import { TokenService } from '@/services/token.service.js';
import { AccessTokenPayload } from '@/types/auth.types.js';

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
  const authHeader = req.headers.authorization;

  if (!authHeader?.startsWith('Bearer ')) {
    res.status(401).json({ message: 'Unauthorized' });
    return;
  }

  const token = authHeader.split(' ')[1];

  try {
    req.account = tokenService.verifyAccessToken(token);
    next();
  } catch {
    res.status(401).json({ message: 'Invalid or expired access token' });
  }
};
