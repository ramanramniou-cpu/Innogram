import { CookieOptions } from 'express';

export const ACCESS_TTL_SECONDS = Number(process.env.JWT_ACCESS_TTL_SEC);
export const REFRESH_TTL_SECONDS = Number(process.env.JWT_REFRESH_TTL_SEC);

export const ACCESS_SECRET = process.env.JWT_ACCESS_SECRET || '';
export const REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || '';

export const BASE_COOKIE_OPTIONS: CookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax',
};

export const REFRESH_COOKIE_OPTIONS: CookieOptions = {
  ...BASE_COOKIE_OPTIONS,
  maxAge: REFRESH_TTL_SECONDS * 1000,
};

export const SALT_ROUNDS = 10;
export const ACCOUNT_REGISTERED_QUEUE = 'auth.account.registered';
