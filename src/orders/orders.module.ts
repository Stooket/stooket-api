import { Module } from '@nestjs/common'
import { OrdersService } from './orders.service'
import { OrdersController } from './orders.controller'
import { DrizzleModule } from 'src/drizzle/drizzle.module'
import { UsersModule } from 'src/users/users.module'
import { ProductsModule } from 'src/products/products.module'
import { NotificationsModule } from 'src/notifications/notifications.module'

@Module({
  imports: [DrizzleModule, UsersModule, ProductsModule, NotificationsModule],
  controllers: [OrdersController],
  providers: [OrdersService],
})
export class OrdersModule {}
