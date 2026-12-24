import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { SessionRepository } from '../sessions/session.repository';
import { AuthenticatedUser } from '../common/types/authenticated-user';

interface AccessTokenPayload {
  sub: string;
  sid: string;
  roles: string[];
  permissions: string[];
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    config: ConfigService,
    private readonly sessions: SessionRepository,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: config.getOrThrow<string>('JWT_ACCESS_SECRET'),
    });
  }

  async validate(payload: AccessTokenPayload): Promise<AuthenticatedUser> {
    const active = await this.sessions.isFamilyActive(payload.sid, payload.sub);
    if (!active) throw new UnauthorizedException('Authentication session is no longer active.');
    return {
      id: payload.sub,
      sessionId: payload.sid,
      roles: payload.roles,
      permissions: payload.permissions,
    };
  }
}
