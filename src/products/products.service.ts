import { HttpException, HttpStatus, Inject, Injectable } from '@nestjs/common'
import { CreateProductDto } from './dto/create-product.dto'
import { UpdateProductDto } from './dto/update-product.dto'
import { DrizzleAsyncProvider } from 'src/drizzle/drizzle.provider'
import { NodePgDatabase } from 'drizzle-orm/node-postgres'
import * as schema from 'src/drizzle/schema'
import { PaginationDto } from 'src/utils/pagination.dto'
import { DEFAULT_PAGE_SIZE } from 'src/utils/constant'
import { and, eq, exists, inArray, sql } from 'drizzle-orm'
import { FilterProductDto } from './dto/filter-product.dto'

@Injectable()
export class ProductsService {
  constructor(@Inject(DrizzleAsyncProvider) private db: NodePgDatabase<typeof schema>) {}

  async create(createProductDto: CreateProductDto, userId: string) {
    const product = await this.db
      .insert(schema.products)
      .values({
        ...createProductDto,
        status: createProductDto.status ?? 'listed',
        user_id: userId,
      })
      .returning()

    return product[0]
  }

  async findAll(paginationDto: PaginationDto, filterProduct: FilterProductDto) {
    const paginationLimit = paginationDto.limit ?? DEFAULT_PAGE_SIZE
    const products = await this.db.query.products.findMany({
      limit: paginationLimit,
      offset: ((paginationDto.page ?? 1) - 1) * paginationLimit,
      with: { user: { with: { profile: true } } },
      where: and(
        filterProduct.status ? eq(schema.products.status, filterProduct.status) : undefined,
        filterProduct.category ? eq(schema.products.category, filterProduct.category) : undefined,
        filterProduct.institute
          ? sql`EXISTS (
              SELECT 1 FROM profiles 
              WHERE profiles.user_id = products.user_id 
              AND profiles.institute_id = ${filterProduct.institute}
            )`
          : undefined,
      ),
    })

    return products
  }

  async findAllByUser(id: string, paginationDto: PaginationDto) {
    const paginationLimit = paginationDto.limit ?? DEFAULT_PAGE_SIZE
    const products = await this.db.query.products.findMany({
      where: eq(schema.products.user_id, id),
      limit: paginationLimit,
      offset: ((paginationDto.page ?? 1) - 1) * paginationLimit,
      with: { user: { with: { profile: true } } },
    })
    return products
  }

  async findOne(id: string) {
    const product = await this.db.query.products.findFirst({
      where: eq(schema.products.id, id),
      with: {
        images: true,
        user: {
          columns: { password: false, refresh_token: false },
          with: {
            profile: {
              with: {
                institute: true,
              },
            },
          },
        },
      },
    })
    return product
  }

  async update(id: string, updateProductDto: UpdateProductDto) {
    const product = await this.db
      .update(schema.products)
      .set({
        ...updateProductDto,
        updated_at: new Date(),
      })
      .where(eq(schema.products.id, id))
      .returning()

    return product[0]
  }

  async remove(id: string) {
    const product = await this.db
      .delete(schema.products)
      .where(eq(schema.products.id, id))
      .returning()

    if (!product.length) {
      throw new HttpException('Product not found', HttpStatus.NOT_FOUND)
    }

    return product[0]
  }
}
