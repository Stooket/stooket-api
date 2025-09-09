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
import { NotificationContext } from 'src/utils/notification-context'
import { UpdateOrderStatusDto } from './dto/update-order-status.dto'

@Injectable()
export class OrdersService {
  constructor(
    @Inject(DrizzleAsyncProvider) private db: NodePgDatabase<typeof schema>,
    private userService: UsersService,
    private productserice: ProductsService,
    private readonly notificationService: NotificationsService,
  ) {}

  async create(createOrderDto: CreateOrderDto, userId: string) {
    const order = await this.db
      .insert(schema.orders)
      .values({
        ...createOrderDto,
        buyer: userId,
      })
      .returning()

    const buyer = await this.userService.findOne(order[0].buyer)
    const product = await this.productserice.findOne(order[0].product_id)

    const payloadBuyer: NotificationPayload = {
      context: NotificationContext.ORDER_PLACED,
      content: {
        title: `You have made an order request `,
        message: `You have successfully requested to purchase ${product?.title} from @${product?.user.username} . Waiting for seller to confirm the request.`,
        image: product?.thumbnail ?? '/notification-default.png',
        link: `/order/details/${order[0].id}`,
      },
    }

    const payloadSeller: NotificationPayload = {
      context: NotificationContext.NEW_ORDER,
      content: {
        title: `New order incoming`,
        message: `@${buyer?.username} requested to order ${product?.title}. You may confirm the request or reject the request by cancelling the order.`,
        image: product?.thumbnail ?? '/notification-order-incoming.png',
        link: `/order/details/${order[0].id}`,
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

  //this action is supposedly can only be access by seller
  async confirmOrder(id: string, updateOrderStatusDto: UpdateOrderStatusDto) {
    const updateOrder = await this.db
      .update(schema.orders)
      .set({
        ...updateOrderStatusDto,
        updated_at: new Date(),
      })
      .where(eq(schema.orders.id, id))
      .returning()

    const buyer = await this.userService.findOne(updateOrder[0].buyer)
    // const seller = await this.userService.findOne(updateOrder[0].seller)
    const product = await this.productserice.findOne(updateOrder[0].product_id)

    const payloadBuyer: NotificationPayload = {
      context: NotificationContext.ORDER_CONFIRMED,
      content: {
        title: `Seller has confirmed your order`,
        message: `Your order request for ${product?.title} is currently in progress. Please contact the seller to complete the order.`,
        image: product?.thumbnail ?? '/notification-default.png',
        link: `/order/details/${updateOrder[0].id}`,
      },
    }

    const payloadSeller: NotificationPayload = {
      context: NotificationContext.ORDER_IN_PROGRESS,
      content: {
        title: `You have confirmed to accept the order`,
        message: `The ${product?.title} ordered by @${buyer?.username} is currently in progress. Contact with buyer to complete the order`,
        image: product?.thumbnail ?? '/notification-order-incoming.png',
        link: `/order/details/${updateOrder[0].id}`,
      },
    }

    await Promise.all([
      this.notificationService.create(buyer?.id!, payloadBuyer),
      this.notificationService.create(product?.user_id!, payloadSeller),
    ])

    return updateOrder[0]
  }

  async completeOrder(id: string, updateOrderStatusDto: UpdateOrderStatusDto) {
    const updateOrder = await this.db
      .update(schema.orders)
      .set({
        ...updateOrderStatusDto,
        updated_at: new Date(),
      })
      .where(eq(schema.orders.id, id))
      .returning()

    const buyer = await this.userService.findOne(updateOrder[0].buyer)
    // const seller = await this.userService.findOne(updateOrder[0].seller)
    const product = await this.productserice.findOne(updateOrder[0].product_id)

    const payloadBuyer: NotificationPayload = {
      context: NotificationContext.ORDER_CONFIRMED,
      content: {
        title: `Hooray! You have completed your order`,
        message: `Your order request for ${product?.title} is completed.`,
        image: product?.thumbnail ?? '/notification-default.png',
        link: `/order/details/${updateOrder[0].id}`,
      },
    }

    const payloadSeller: NotificationPayload = {
      context: NotificationContext.ORDER_IN_PROGRESS,
      content: {
        title: `Excellent Business! Order has completed`,
        message: `The ${product?.title} ordered by @${buyer?.username} is completed. Keep using Stooket to grow your business!`,
        image: product?.thumbnail ?? '/notification-default.png',
        link: `/order/details/${updateOrder[0].id}`,
      },
    }

    await Promise.all([
      this.notificationService.create(buyer?.id!, payloadBuyer),
      this.notificationService.create(product?.user_id!, payloadSeller),
    ])

    return updateOrder[0]
  }

  remove(id: number) {
    return `This action removes a #${id} order`
  }
}
