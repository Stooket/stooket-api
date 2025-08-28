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
import { UsersService } from 'src/users/users.service'
import { ProductsService } from 'src/products/products.service'
import { NotificationsService } from 'src/notifications/notifications.service'
import { _Notification, NotificationPayload } from 'src/notifications/entities/notification.entity'

@Injectable()
export class OrdersService {
  constructor(
    @Inject(DrizzleAsyncProvider) private db: NodePgDatabase<typeof schema>,
    private userService: UsersService,
    private productserice: ProductsService,
    private readonly notificationService: NotificationsService,
  ) {}

  async create(createOrderDto: CreateOrderDto, userId: string) {
    const buyer = await this.userService.findOne(userId)
    const product = await this.productserice.findOne(createOrderDto.product_id)
    const order = await this.db
      .insert(schema.orders)
      .values({
        ...createOrderDto,
        buyer: userId,
      })
      .returning()

    const payloadBuyer: NotificationPayload = {
      context: 'order-created',
      content: {
        title: `Your order in progress`,
        message: `You have requested to order ${product?.title}`,
        image: product?.thumbnail ?? '/profile.jpg',
        link: `/order/${order[0].id}`,
      },
    }

    const payloadSeller: NotificationPayload = {
      context: 'order-created',
      content: {
        title: `You have new order`,
        message: `@${buyer?.username} request to order ${product?.title}`,
        image: product?.thumbnail ?? '/profile.jpg',
        link: `/order/${order[0].id}`,
      },
    }

    await Promise.all([
      this.notificationService.create(buyer?.id!, payloadBuyer),
      this.notificationService.create(product?.user_id!, payloadSeller),
    ])

    return order[0]
  }

  async findAll(paginationDto: PaginationDto, filterOrder: FilterOrderDto, userId: string) {
    const paginationLimit = paginationDto.limit ?? DEFAULT_PAGE_SIZE
    const orders = await this.db.query.orders.findMany({
      limit: paginationLimit,
      offset: ((paginationDto.page ?? 1) - 1) * paginationLimit,
      with: {
        product: {
          with: { user: { with: { profile: true } } },
        },
        buyer: { with: { profile: true } },
        seller: { with: { profile: true } },
      },
      where: and(
        eq(schema.orders.buyer, userId),
        filterOrder.status ? eq(schema.orders.status, filterOrder.status) : undefined,
      ),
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
