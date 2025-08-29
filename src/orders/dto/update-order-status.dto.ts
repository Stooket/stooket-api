import { IsDate, IsEnum, IsJSON, IsOptional } from 'class-validator'
import { Transform } from 'class-transformer'
import { orderStatusEnum } from 'src/drizzle/schema'

export class UpdateOrderStatusDto {
  @IsEnum(orderStatusEnum.enumValues)
  status: 'to-confirm' | 'in-progress' | 'completed' | 'cancelled'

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
