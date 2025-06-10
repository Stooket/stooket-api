import { IsEnum, IsNotEmpty, IsNumber, IsOptional, IsPositive, IsString, Min } from 'class-validator'

export class CreateProductDto {
  @IsString()
  @IsNotEmpty()
  title: string

  @IsString()
  @IsNotEmpty()
  category: string

  @IsString()
  @IsOptional()
  description?: string

  @IsNumber()
  @Min(0) 
  price: number

  @IsString()
  @IsNotEmpty()
  thumbnail: string

  @IsEnum(['listed', 'unlisted', 'sold'])
  @IsOptional()
  status?: 'listed' | 'unlisted' | 'sold'
}
