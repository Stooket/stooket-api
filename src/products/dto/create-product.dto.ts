import { ApiProperty } from '@nestjs/swagger'
import { IsEnum, IsNotEmpty, IsNumber, IsOptional, IsString, Min } from 'class-validator'
import { productStatusEnum } from 'src/drizzle/schema'

export class CreateProductDto {
  @ApiProperty({ example: 'iPhone 13', description: 'Product title', required: true })
  @IsString()
  @IsNotEmpty()
  title: string

  @ApiProperty({ example: 'Tech & Gadgets', description: 'Product category', required: true })
  @IsString()
  @IsNotEmpty()
  category: string

  @ApiProperty({
    example: 'Latest model of iPhone',
    description: 'Product description',
    required: false,
  })
  @IsString()
  @IsOptional()
  description?: string

  @ApiProperty({ example: 988.9, description: 'Product price', required: true })
  @IsNumber()
  @Min(0)
  price: number

  @ApiProperty({
    example: 'http://example.com/image.jpg',
    description: 'Product thumbnail',
    required: true,
  })
  @IsString()
  @IsNotEmpty()
  thumbnail: string

  @ApiProperty({
    example: 'listed',
    description: 'Product status',
    required: false,
    enum: ['listed', 'unlisted', 'sold'],
  })
  @IsEnum(productStatusEnum.enumValues)
  @IsOptional()
  status?: 'listed' | 'unlisted' | 'sold'
}
