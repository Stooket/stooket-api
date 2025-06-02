import { ConfigType } from '@nestjs/config'
import { PassportStrategy } from '@nestjs/passport'
import { ExtractJwt, Strategy } from 'passport-jwt'
import jwtConfig from '../configs/jwt.config'
import { AuthJwtPayload } from '../types/auth-jwtPayload'
import { Inject, Injectable } from '@nestjs/common'

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy, 'jwt') {
  constructor(@Inject(jwtConfig.KEY) private _jwtConfig: ConfigType<typeof jwtConfig>) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      secretOrKey: _jwtConfig.secret!,
      ignoreExpiration: false,
    })
  }

  validate(payload: AuthJwtPayload) {
    return { id: payload.sub }
  }
}
