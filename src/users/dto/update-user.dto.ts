import { PartialType } from '@nestjs/mapped-types'
import { CreateUserDto } from './create-user.dto'
import { IsBoolean, IsOptional, IsString, IsUrl } from 'class-validator'

export class UpdateUserDto extends PartialType(CreateUserDto) {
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
  is_student?: string

  @IsBoolean()
  @IsOptional()
  institute_id?: string
}
