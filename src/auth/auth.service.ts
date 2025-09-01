import { Inject, Injectable, UnauthorizedException, BadRequestException } from '@nestjs/common'
import { UsersService } from 'src/users/users.service'
import * as bcrypt from 'bcrypt'
import * as argon2 from 'argon2'
import { JwtService } from '@nestjs/jwt'
import { AuthJwtPayload } from './types/auth-jwtPayload'
import refreshJwtConfig from './configs/refresh-jwt.config'
import { ConfigType } from '@nestjs/config'
import { RegisterDto } from './dto/register.dto'
import 'dotenv/config'

@Injectable()
export class AuthService {
  private readonly UUID_REGEX =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
    @Inject(refreshJwtConfig.KEY) private refreshTokenConfig: ConfigType<typeof refreshJwtConfig>,
  ) {}

  private validateUUID(id: string): boolean {
    return this.UUID_REGEX.test(id)
  }

  async validateLocalUser(email: string, password: string) {
    const user = await this.usersService.findOneByEmail(email)

    if (!user) throw new UnauthorizedException('User not found.')

    const isPasswordMatch = await bcrypt.compare(password, user.password!)
    if (!isPasswordMatch) throw new UnauthorizedException('Invalid credentials.')

    return { id: user.id, email: user.email }
  }

  async login(userId: string, email: string) {
    const { accessToken, refreshToken } = await this.generateToken(userId)
    const hashedRefreshToken = await argon2.hash(refreshToken)
    const currentDate = new Date()
    const tokenExpiresIn = 15

    await this.usersService.updateRefreshToken(userId, hashedRefreshToken)
    return {
      id: userId,
      email,
      accessToken,
      refreshToken,
      expiresAt: currentDate.setMinutes(currentDate.getMinutes() + tokenExpiresIn),
      // expiresIn: process.env.JWT_EXPIRES_IN,
    }
  }

  async generateToken(userId: string) {
    const payload: AuthJwtPayload = { sub: userId }
    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(payload),
      this.jwtService.signAsync(payload, this.refreshTokenConfig),
    ])

    return {
      accessToken,
      refreshToken,
    }
  }

  async verifyJwt(jwt: string): Promise<any> {
    return this.jwtService.verifyAsync(jwt)
  }

  async refreshToken(userId: string, email: string) {
    const { accessToken, refreshToken } = await this.generateToken(userId)
    const hashedRefreshToken = await argon2.hash(refreshToken)
    const currentDate = new Date()
    const tokenExpiresIn = 15

    await this.usersService.updateRefreshToken(userId, hashedRefreshToken)

    return {
      user: { id: userId, email },
      accessToken,
      refreshToken,
      expiresAt: currentDate.setMinutes(currentDate.getMinutes() + tokenExpiresIn),
    }
  }

  async validateJwtUser(userId: string) {
    if (!userId || !this.validateUUID(userId)) {
      throw new BadRequestException('Invalid user ID format')
    }
    const user = await this.usersService.findOne(userId)
    if (!user) throw new UnauthorizedException('User not found!')
    const currentUser = { id: user.id }
    return currentUser
  }

  async validateRefreshToken(userId: string, refreshToken: string) {
    const user = await this.usersService.findOne(userId)
    if (!user || !user.refresh_token) throw new UnauthorizedException('Invalid refresh token.')

    const isRequestTokenMatch = await argon2.verify(user.refresh_token, refreshToken)
    if (!isRequestTokenMatch) throw new UnauthorizedException('Invalid refresh token.')
    return { id: userId, email: user.email }
  }

  async register(createUserDto: RegisterDto) {
    const user = await this.usersService.create(createUserDto)

    return user
  }

  async logout(userId: string) {
    await this.usersService.updateRefreshToken(userId, null)
  }
}
