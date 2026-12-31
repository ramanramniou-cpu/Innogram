export interface SignUpDto {
  email: string;
  password: string;
  username: string;
}

export interface UpdatePasswordDto {
  oldPassword: string;
  newPassword: string;
}

export interface SignInDto {
  email: string;
  password: string;
}

export interface AccountRecord {
  id: string;
  userId: string;
  email: string;
  passwordHash: string;
  username: string;
}

export interface AccessTokenPayload {
  accountId: string;
  email: string;
}

export interface RefreshTokenPayload {
  accountId: string;
  sessionId: string;
  email: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}
