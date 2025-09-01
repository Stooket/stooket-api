import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Request,
  UseGuards,
} from '@nestjs/common'
import { AuthService } from './auth.service'
import { LocalAuthGuard } from './guards/local-auth/local-auth.guard'
import { RefreshJwtAuthGuard } from './guards/refresh-jwt-auth/refresh-jwt-auth.guard'
import { JwtAuthGuard } from './guards/jwt-auth/jwt-auth.guard'
import { RegisterDto } from './dto/register.dto'

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @HttpCode(HttpStatus.OK)
  @UseGuards(LocalAuthGuard)
  @Post('login')
  login(@Request() req) {
    console.log('login triggred')
    return this.authService.login(req.user.id, req.user.email)
  }

  @UseGuards(JwtAuthGuard)
  @Get('/validate-auth')
  complete() {
    return 'OK'
  }

  @UseGuards(RefreshJwtAuthGuard)
  @Post('refresh')
  refreshToken(@Request() req) {
    console.log('refresh token triggred')
    return this.authService.refreshToken(req.user.id, req.user.email)
  }

  @Post('register')
  @HttpCode(HttpStatus.CREATED)
  create(@Body() createUserDto: RegisterDto) {
    return this.authService.register(createUserDto)
  }

  @HttpCode(HttpStatus.OK)
  @UseGuards(JwtAuthGuard)
  @Post('logout')
  logout(@Request() req) {
    return this.authService.logout(req.user.id)
  }
}
