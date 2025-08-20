import { Inject, Injectable } from '@nestjs/common'
import { CreateOrderDto } from './dto/create-order.dto'
import { UpdateOrderDto } from './dto/update-order.dto'
import { DrizzleAsyncProvider } from 'src/drizzle/drizzle.provider'
import * as schema from 'src/drizzle/schema'
import { NodePgDatabase } from 'drizzle-orm/node-postgres'
import { PaginationDto } from 'src/utils/pagination.dto'
import { DEFAULT_PAGE_SIZE } from 'src/utils/constant'
import { eq } from 'drizzle-orm'

@Injectable()
export class OrdersService {
  constructor(@Inject(DrizzleAsyncProvider) private db: NodePgDatabase<typeof schema>) {}

  async create(createOrderDto: CreateOrderDto, userId: string) {
    const order = await this.db
      .insert(schema.orders)
      .values({
        ...createOrderDto,
        buyer: userId,
      })
      .returning()

    return order[0]
  }

  async findAll(paginationDto: PaginationDto) {
    const paginationLimit = paginationDto.limit ?? DEFAULT_PAGE_SIZE
    const orders = await this.db.query.orders.findMany({
      limit: paginationLimit,
      offset: ((paginationDto.page ?? 1) - 1) * paginationLimit,
      with: {
        product: true,
        buyer: true,
        seller: true,
      },
    })
    return orders
  }

  async findOne(id: string) {
    const order = await this.db.query.orders.findFirst({
      where: eq(schema.orders.id, id),
      with: {
        product: true,
        buyer: true,
        seller: true,
      },
    })

    return order
  }

  update(id: number, updateOrderDto: UpdateOrderDto) {
    return `This action updates a #${id} order`
  }

  remove(id: number) {
    return `This action removes a #${id} order`
  }
}
