import { IsEnum, IsOptional } from 'class-validator'
import { orderStatusEnum } from 'src/drizzle/schema'

export class FilterOrderDto {
  @IsEnum(orderStatusEnum.enumValues)
  @IsOptional()
  status: 'to-confirm' | 'in-progress' | 'completed' | 'cancelled'
}
