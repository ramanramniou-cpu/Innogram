import { type TokenPayload } from 'google-auth-library';

export const handleCatchError = (
  error: any,
): { status?: number; message: string } => {
  const status = error.response?.status;
  const message = error.response?.data?.message || error.message;

  return { status, message };
};

export const generateUniqueUsername = ({
  name,
  email,
  sub,
}: TokenPayload): string => {
  const baseUsername = (name ?? (email as string).split('@')[0])
    .toLowerCase()
    .replace(/[^a-z0-9_]/g, '_');

  return `${baseUsername}_${sub.slice(-5)}`;
};
