import { IsEnum, IsNotEmpty, IsNumber, IsOptional, IsString, Min } from 'class-validator'
import { productStatusEnum } from 'src/drizzle/schema'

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

  @IsEnum(productStatusEnum.enumValues)
  @IsOptional()
  status?: 'listed' | 'unlisted' | 'sold'
}
