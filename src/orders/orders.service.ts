import { Inject, Injectable } from '@nestjs/common'
import { CreateOrderDto } from './dto/create-order.dto'
import { UpdateOrderDto } from './dto/update-order.dto'
import { DrizzleAsyncProvider } from 'src/drizzle/drizzle.provider'
import * as schema from 'src/drizzle/schema'
import { NodePgDatabase } from 'drizzle-orm/node-postgres'
import { PaginationDto } from 'src/utils/pagination.dto'
import { DEFAULT_PAGE_SIZE } from 'src/utils/constant'
import { and, eq } from 'drizzle-orm'
import { FilterOrderDto } from './dto/filter-order.dto'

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

  async findAll(paginationDto: PaginationDto, filterOrder: FilterOrderDto, userId: string) {
    const paginationLimit = paginationDto.limit ?? DEFAULT_PAGE_SIZE
    const orders = await this.db.query.orders.findMany({
      limit: paginationLimit,
      offset: ((paginationDto.page ?? 1) - 1) * paginationLimit,
      with: {
        product: {
          with: {
            user: {
              with: { profile: true },
            },
          },
        },
        buyer: {
          with: {
            profile: true,
          },
        },
        seller: {
          with: {
            profile: true,
          },
        },
      },
      where: and(eq(schema.orders.buyer, userId), eq(schema.orders.status, filterOrder.status)),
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

  async update(id: string, updateOrderDto: UpdateOrderDto) {
    const updateOrder = await this.db
      .update(schema.orders)
      .set({
        ...updateOrderDto,
        updated_at: new Date(),
      })
      .where(eq(schema.orders.id, id))
      .returning()

    return updateOrder[0]
  }

  remove(id: number) {
    return `This action removes a #${id} order`
  }
}
