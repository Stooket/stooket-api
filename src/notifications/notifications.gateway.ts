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
        // console.log('disconnect user')
        return this.disconnect(socket)
      } else {
        // console.log('do smth', user)
        socket.join(user.id)
        const notification = await this.notificationsService.findAllByReceiver(user.id)
        // Only emit notification to the specific connected client
        console.log(user.id)
        return this.server.to(user.id).emit('notification', notification)
      }
    } catch {
      // console.log('disconnect user')
      return this.disconnect(socket)
    }
  }

  async handleDisconnect(socket: Socket) {
    // console.log('disconnect: ', socket.id)
    socket.disconnect()
  }

  // sendToUser(userId: string, event: string, payload: any) {
  //   this.server.to(userId).emit(event, payload)
  // }

  // sendToUsers(userIds: string[], event: string, payload: any) {
  //   for (const id of userIds) this.server.to(id).emit(event, payload)
  // }

  @OnEvent('notification.created')
  async create(payload: { receiverId: string; notification: Notification }) {
    return this.server.to(payload.receiverId).emit('notification', payload.notification)
  }

  @SubscribeMessage('findAllNotificationsByReceiver')
  findAllByReceiver(@MessageBody() userId: string) {
    return this.notificationsService.findAllByReceiver(userId)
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
