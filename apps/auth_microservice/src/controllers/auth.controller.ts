import { Request, Response } from 'express';

import { AuthService } from '@/services/auth.service.js';

import { handleCatchError } from '@/utils/common.js';
import {
  BASE_COOKIE_OPTIONS,
  REFRESH_COOKIE_OPTIONS,
} from '@/constants/common.js';

export class AuthController {
  constructor(private readonly authService = new AuthService()) {}

  signUp = async (req: Request, res: Response): Promise<void> => {
    try {
      const { accountId, tokens } = await this.authService.signUp(req.body);

      res.cookie('refreshToken', tokens.refreshToken, REFRESH_COOKIE_OPTIONS);
      res.status(201).json({ accountId, accessToken: tokens.accessToken });
    } catch (error: any) {
      const { status, message } = handleCatchError(error);
      res.status(status || 400).json({ message });
    }
  };

  signIn = async (req: Request, res: Response): Promise<void> => {
    try {
      const { accountId, tokens } = await this.authService.signIn(req.body);

      res.cookie('refreshToken', tokens.refreshToken, REFRESH_COOKIE_OPTIONS);
      res.json({ accountId, accessToken: tokens.accessToken });
    } catch (error: any) {
      const { status, message } = handleCatchError(error);
      res.status(status || 401).json({ message });
    }
  };

  refresh = async (req: Request, res: Response): Promise<void> => {
    try {
      const refreshToken = req.cookies?.refreshToken;

      if (!refreshToken) {
        res.status(401).json({ message: 'Refresh token missing' });
        return;
      }

      const tokens = await this.authService.refresh(refreshToken);

      res.cookie('refreshToken', tokens.refreshToken, REFRESH_COOKIE_OPTIONS);
      res.json({ accessToken: tokens.accessToken });
    } catch (error: any) {
      const { status, message } = handleCatchError(error);
      res.status(status || 401).json({ message });
    }
  };

  signOut = async (req: Request, res: Response): Promise<void> => {
    try {
      const refreshToken = req.cookies?.refreshToken;

      if (!refreshToken) throw new Error('Provide token');

      await this.authService.signOut(refreshToken);

      res.clearCookie('refreshToken', BASE_COOKIE_OPTIONS);
      res.json({ message: 'Signed out successfully' });
    } catch (error: any) {
      const { status, message } = handleCatchError(error);
      res.status(status || 400).json({ message });
    }
  };

  changePassword = async (req: Request, res: Response): Promise<void> => {
    try {
      const { accountId, tokens } = await this.authService.updatePassword(
        req.body,
        req.account!,
      );

      res.cookie('refreshToken', tokens.refreshToken, REFRESH_COOKIE_OPTIONS);
      res.status(201).json({ accountId, accessToken: tokens.accessToken });
    } catch (error: any) {
      const { status, message } = handleCatchError(error);
      res.status(status || 400).json({ message });
    }
  };

  googleRedirect = (_req: Request, res: Response): void => {
    const url = this.authService.getGoogleAuthUrl();
    res.redirect(url);
  };

  googleCallback = async (req: Request, res: Response): Promise<void> => {
    try {
      const code = req.query.code as string | undefined;

      if (!code) {
        res.status(400).json({ message: 'Authorization code is missing' });
        return;
      }

      const { tokens } = await this.authService.handleGoogleCallback(code);

      res.cookie('refreshToken', tokens.refreshToken, REFRESH_COOKIE_OPTIONS);
      res.redirect(`${process.env.CLIENT_URL}/auth/google/success`);
    } catch (error: any) {
      const { status, message } = handleCatchError(error);
      res.status(status || 401).json({ message });
    }
  };
}
