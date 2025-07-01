import { ApiProperty } from '@nestjs/swagger'
import { IsEmail, IsNotEmpty, IsOptional, IsString } from 'class-validator'

export class RegisterDto {
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ example: 'John Doe', description: 'The name of the user' })
  name: string

  @IsString()
  @IsEmail()
  @IsNotEmpty()
  @ApiProperty({ example: 'johndoe@mail.com', description: 'The email of the user' })
  email: string

  @IsString()
  @IsOptional()
  @ApiProperty({ example: 'abc123123', description: 'The password of the user' })
  password?: string
}
