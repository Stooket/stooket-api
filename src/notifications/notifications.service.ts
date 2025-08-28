import { Inject, Injectable } from '@nestjs/common'
import { CreateNotificationDto } from './dto/create-notification.dto'
import { UpdateNotificationDto } from './dto/update-notification.dto'
import { DrizzleAsyncProvider } from 'src/drizzle/drizzle.provider'
import { NodePgDatabase } from 'drizzle-orm/node-postgres'
import * as schema from '../drizzle/schema'
import { EventEmitter2 } from '@nestjs/event-emitter'
import { eq } from 'drizzle-orm'

@Injectable()
export class NotificationsService {
  constructor(
    @Inject(DrizzleAsyncProvider) private db: NodePgDatabase<typeof schema>,
    private events: EventEmitter2,
  ) {}

  async create(receiverId: string, createNotificationDto: CreateNotificationDto) {
    const notificationData = JSON.parse(JSON.stringify(createNotificationDto))

    const notification = await this.db
      .insert(schema.notifications)
      .values({
        receiver: receiverId,
        ...notificationData,
      })
      .returning()

    this.events.emit('notification.created', { receiverId, notification: notification[0] })

    return notification[0]
  }

  async findAllByReceiver(userId: string) {
    const notifications = await this.db.query.notifications.findMany({
      where: eq(schema.notifications.receiver, userId),
    })
    return notifications
  }

  update(id: number, updateNotificationDto: UpdateNotificationDto) {
    return `This action updates a #${id} notification`
  }

  remove(id: number) {
    return `This action removes a #${id} notification`
  }
}
