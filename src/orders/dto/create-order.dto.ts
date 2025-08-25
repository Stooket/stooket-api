import { IsEnum, IsNotEmpty, IsNumber, IsOptional, IsString } from 'class-validator'

export class CreateOrderDto {
  // Seller is user IDs (UUID)
  @IsString()
  @IsNotEmpty()
  seller: string

  @IsString()
  @IsNotEmpty()
  buyer_phone_number: string

  @IsString()
  @IsOptional()
  message?: string

  @IsString()
  @IsOptional()
  @IsNotEmpty()
  location?: string

  @IsNumber()
  @IsNotEmpty()
  total_price: number

  @IsEnum(['to-confirm', 'in-progress', 'completed', 'cancelled'])
  @IsOptional()
  status?: 'to-confirm' | 'in-progress' | 'completed' | 'cancelled'

  @IsString()
  @IsNotEmpty()
  product_id: string
}
