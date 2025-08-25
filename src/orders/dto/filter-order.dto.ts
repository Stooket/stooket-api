import { IsEnum, IsOptional } from 'class-validator'

export class FilterOrderDto {
  @IsEnum(['to-confirm', 'in-progress', 'completed', 'cancelled'])
  @IsOptional()
  status: 'to-confirm' | 'in-progress' | 'completed' | 'cancelled'
}
