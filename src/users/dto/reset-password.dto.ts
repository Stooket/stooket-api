import { PartialType } from '@nestjs/mapped-types'
import { CreateUserDto } from './create-user.dto'
import { IsString } from 'class-validator'

export class ResetPasswordDto {
  @IsString()
  existing_password?: string

  @IsString()
  new_password: string

  @IsString()
  new_password_confirmation: string
}
