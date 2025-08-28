import { Type } from 'class-transformer'
import { IsEnum, IsInt, IsOptional, IsPositive, IsString } from 'class-validator'
import { productStatusEnum } from 'src/drizzle/schema'

export class FilterProductDto {
  @IsEnum(productStatusEnum.enumValues)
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
