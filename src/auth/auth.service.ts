import { Injectable, UnauthorizedException } from '@nestjs/common'
import { CreateUserDto } from 'src/users/dto/create-user.dto'
import { UsersService } from 'src/users/users.service'
import * as bcrypt from 'bcrypt'
import { JwtService } from '@nestjs/jwt'
import { AuthJwtPayload } from './types/auth-jwtPayload'

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
  ) {}
  async validateUser(email: string, password: string) {
    const user = await this.usersService.findOneByEmail(email)

    if (!user) throw new UnauthorizedException('User not found.')

    const isPasswordMatch = await bcrypt.compare(password, user.password!)
    if (!isPasswordMatch) throw new UnauthorizedException('Invalid credentials.')

    return { id: user.id }
  }

  login(id: string) {
    const payload: AuthJwtPayload = { sub: id }
    return this.jwtService.sign(payload)
  }
  async register(createUserDto: CreateUserDto) {
    const user = await this.usersService.create(createUserDto)

    return user
  }
}
