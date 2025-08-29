import {
  WebSocketGateway,
  SubscribeMessage,
  MessageBody,
  WebSocketServer,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets'
import { Server, Socket } from 'socket.io'
import { NotificationsService } from './notifications.service'
import { UsersService } from 'src/users/users.service'
import { AuthService } from 'src/auth/auth.service'
import { UnauthorizedException } from '@nestjs/common'
import { OnEvent } from '@nestjs/event-emitter'
import { _Notification } from './entities/notification.entity'

@WebSocketGateway(80, {
  cors: {
    origin: ['http://localhost:3001'],
  },
})
export class NotificationsGateway implements OnGatewayConnection, OnGatewayDisconnect {
  constructor(
    private userService: UsersService,
    private authService: AuthService,
    private readonly notificationsService: NotificationsService,
  ) {}

  @WebSocketServer()
  server: Server

  async handleConnection(socket: Socket) {
    try {
      // if the token is not verified, this will throw and we can catch & disconnect the user
      const decodedToken = await this.authService.verifyJwt(socket.handshake.auth.Authorization)
      const user = await this.userService.findOne(decodedToken.sub)

      if (!user) {
        return this.disconnect(socket)
      } else {
        socket.join(user.id)
      }
    } catch {
      return this.disconnect(socket)
    }
  }

  async handleDisconnect(socket: Socket) {
    socket.disconnect()
  }

  @OnEvent('notification.created')
  async create(payload: { receiverId: string; notification: _Notification }) {
    return this.server.to(payload.receiverId).emit('notification', payload.notification)
  }

  @SubscribeMessage('requestNotifications')
  async requestNotifications(socket: Socket) {
    try {
      const decodedToken = await this.authService.verifyJwt(socket.handshake.auth.Authorization)
      const user = await this.userService.findOne(decodedToken.sub)

      if (user) {
        const notifications = await this.notificationsService.findAllByReceiver(user.id)
        return this.server.to(user.id).emit('notifications_sync', notifications)
      }
    } catch (error) {
      console.error('Error requesting notifications:', error)
    }
  }

  @SubscribeMessage('removeNotification')
  remove(@MessageBody() id: number) {
    return this.notificationsService.remove(id)
  }

  private disconnect(socket: Socket) {
    socket.emit('Error', new UnauthorizedException())
    socket.disconnect()
  }
}
