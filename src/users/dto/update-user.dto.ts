import { PartialType } from '@nestjs/mapped-types'
import { CreateUserDto } from './create-user.dto'
import { IsBoolean, IsEmail, IsNumber, IsOptional, IsString, IsUrl } from 'class-validator'

export class UpdateUserDto extends PartialType(CreateUserDto) {
  @IsString()
  @IsEmail()
  @IsOptional()
  email?: string

  @IsString()
  @IsEmail()
  @IsOptional()
  username?: string

  @IsString()
  @IsOptional()
  name?: string

  @IsString()
  @IsUrl()
  @IsOptional()
  image?: string

  @IsString()
  @IsOptional()
  phone_number?: string

  @IsBoolean()
  @IsOptional()
  is_student?: boolean

  @IsNumber()
  @IsOptional()
  institute_id?: number
}
