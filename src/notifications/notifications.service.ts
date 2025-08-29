import { Inject, Injectable } from '@nestjs/common'
import { CreateNotificationDto } from './dto/create-notification.dto'
import { UpdateNotificationDto } from './dto/update-notification.dto'
import { DrizzleAsyncProvider } from 'src/drizzle/drizzle.provider'
import { NodePgDatabase } from 'drizzle-orm/node-postgres'
import * as schema from '../drizzle/schema'
import { EventEmitter2 } from '@nestjs/event-emitter'
import { asc, desc, eq } from 'drizzle-orm'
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

  update(id: number, updateNotificationDto: UpdateNotificationDto) {
    return `This action updates a #${id} notification`
  }

  remove(id: number) {
    return `This action removes a #${id} notification`
  }
}
