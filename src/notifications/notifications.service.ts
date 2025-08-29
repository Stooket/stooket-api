import { HttpException, HttpStatus, Inject, Injectable } from '@nestjs/common'
import { CreateNotificationDto } from './dto/create-notification.dto'
import { DrizzleAsyncProvider } from 'src/drizzle/drizzle.provider'
import { NodePgDatabase } from 'drizzle-orm/node-postgres'
import * as schema from '../drizzle/schema'
import { EventEmitter2 } from '@nestjs/event-emitter'
import { and, asc, desc, eq } from 'drizzle-orm'
import { _Notification } from './entities/notification.entity'

@Injectable()
export class NotificationsService {
  constructor(
    @Inject(DrizzleAsyncProvider) private db: NodePgDatabase<typeof schema>,
    private events: EventEmitter2,
  ) {}

  async create(receiverId: string, createNotificationDto: CreateNotificationDto) {
    const notificationData: _Notification = JSON.parse(JSON.stringify(createNotificationDto))

    const notification = await this.db
      .insert(schema.notifications)
      .values({
        ...notificationData,
        receiver: receiverId,
      })
      .returning()

    this.events.emit('notification.created', { receiverId, notification: notification[0] })

    return notification[0]
  }

  async findAllByReceiver(userId: string) {
    const notifications = await this.db.query.notifications.findMany({
      where: eq(schema.notifications.receiver, userId),
      orderBy: asc(schema.notifications.created_at),
    })
    return notifications
  }

  async findUnreadByReceiver(userId: string) {
    const notifications = await this.db.query.notifications.findMany({
      where: eq(schema.notifications.receiver, userId),
      orderBy: desc(schema.notifications.created_at),
    })
    // Filter unread notifications (assuming status field exists)
    return notifications.filter((notification) => notification.status === 'sent')
  }

  async markAsRead(notificationId: string, userId: string) {
    const updated = await this.db
      .update(schema.notifications)
      .set({ status: 'read', updated_at: new Date() })
      .where(
        and(eq(schema.notifications.id, notificationId), eq(schema.notifications.receiver, userId)),
      )
      .returning()

    if (!updated.length) {
      throw new HttpException('Notification not found', HttpStatus.NOT_FOUND)
    }

    return updated[0]
  }

  async markAllAsRead(userId: string) {
    const updated = await this.db
      .update(schema.notifications)
      .set({ status: 'read', updated_at: new Date() })
      .where(eq(schema.notifications.receiver, userId))
      .returning()

    return updated
  }

  async remove(id: string) {
    const product = await this.db
      .delete(schema.notifications)
      .where(eq(schema.orders.id, id))
      .returning()

    if (!product.length) {
      throw new HttpException('Notification not found', HttpStatus.NOT_FOUND)
    }

    return product[0]
  }
}
