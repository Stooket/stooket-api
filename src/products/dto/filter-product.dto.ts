import { Transform, Type } from 'class-transformer'
import { IsEnum, IsInt, IsOptional, IsPositive, IsString } from 'class-validator'

export class FilterProductDto {
  @IsEnum(['listed', 'unlisted', 'sold'])
  @IsOptional()
  status: 'listed' | 'unlisted' | 'sold'

  @IsString()
  @IsOptional()
  category: string

  @IsInt()
  @IsPositive()
  @Type(() => Number)
  @IsOptional()
  institute: number
}
