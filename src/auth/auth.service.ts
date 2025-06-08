import { Inject, Injectable, UnauthorizedException } from '@nestjs/common'
import { CreateUserDto } from 'src/users/dto/create-user.dto'
import { UsersService } from 'src/users/users.service'
import * as bcrypt from 'bcrypt'
import * as argon2 from 'argon2'
import { JwtService } from '@nestjs/jwt'
import { AuthJwtPayload } from './types/auth-jwtPayload'
import refreshJwtConfig from './configs/refresh-jwt.config'
import { ConfigType } from '@nestjs/config'

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
    @Inject(refreshJwtConfig.KEY) private refreshTokenConfig: ConfigType<typeof refreshJwtConfig>,
  ) {}
  async validateUser(email: string, password: string) {
    const user = await this.usersService.findOneByEmail(email)

    if (!user) throw new UnauthorizedException('User not found.')

    const isPasswordMatch = await bcrypt.compare(password, user.password!)
    if (!isPasswordMatch) throw new UnauthorizedException('Invalid credentials.')

    return { id: user.id, email: user.email }
  }

  async login(id: string) {
    const payload: AuthJwtPayload = { sub: id }
    const accessToken = this.jwtService.sign(payload)
    const refreshToken = this.jwtService.sign(payload, this.refreshTokenConfig)
    const hashedRefreshToken = await argon2.hash(refreshToken)

    await this.usersService.updateRefreshToken(id, hashedRefreshToken)
    return {
      id,
      accessToken,
      refreshToken,
    }
  }

  async refreshToken(id: string) {
    const payload: AuthJwtPayload = { sub: id }
    const token = this.jwtService.sign(payload)
    const refreshToken = this.jwtService.sign(payload, this.refreshTokenConfig)
    const hashedRefreshToken = argon2.hash(refreshToken)

    await this.usersService.updateRefreshToken(id, hashedRefreshToken)
    return {
      id,
      token,
      refreshToken,
    }
  }

  async validateRefreshToken(userId: string, refreshToken: string) {
    const user = await this.usersService.findOne(userId)
    if (!user || !user.refresh_token) throw new UnauthorizedException('invalid refresh token.')

    const isRequestTokenMatch = await argon2.verify(user.refresh_token, refreshToken)
    if (!isRequestTokenMatch) throw new UnauthorizedException('invalid refresh token.')

    return { id: userId }
  }

  async register(createUserDto: CreateUserDto) {
    const user = await this.usersService.create(createUserDto)

    return user
  }

  async logout(userId: string) {
    await this.usersService.updateRefreshToken(userId, null)
  }
}
