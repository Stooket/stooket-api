import {
  IsBoolean,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsPhoneNumber,
  IsString,
  IsUrl,
} from 'class-validator'

export class CreateProfileDto {
  @IsString()
  @IsNotEmpty()
  user_id: string

  @IsString()
  @IsOptional()
  name?: string

  @IsString()
  @IsUrl()
  @IsOptional()
  avatar?: string

  @IsString()
  @IsPhoneNumber()
  @IsOptional()
  phone_number?: string

  @IsBoolean()
  @IsOptional()
  is_student?: boolean

  @IsNumber()
  @IsOptional()
  institute_id?: number
}
