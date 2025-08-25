import { PartialType } from '@nestjs/swagger'
import { CreateOrderDto } from './create-order.dto'
import { IsDate, IsJSON, IsOptional } from 'class-validator'
import { Transform, Type } from 'class-transformer'

export class UpdateOrderDto extends PartialType(CreateOrderDto) {
  @IsJSON()
  @IsOptional()
  cancellation_info: {
    reason: string
    cancelled_by: 'seller' | 'buyer' | 'system'
    cancelled_at: Date
  }

  @IsOptional()
  @IsDate()
  @Transform(({ value }) => (value ? new Date(value) : value))
  completed_at: Date
}
