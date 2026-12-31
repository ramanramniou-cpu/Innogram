import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Request } from 'express';
import { AccessTokenCore, AccessTokenPayload } from '@innogram/shared';

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(private readonly tokenService: AccessTokenCore) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context
      .switchToHttp()
      .getRequest<Request & { account?: AccessTokenPayload }>();

    const token = this.tokenService.extractTokenFromHeader(
      request.headers.authorization,
    );

    if (!token) throw new UnauthorizedException('Access token is missing');

    try {
      request.account = this.tokenService.verifyAccessToken(token);
      return true;
    } catch {
      throw new UnauthorizedException('Invalid or expired access token');
    }
  }
}
