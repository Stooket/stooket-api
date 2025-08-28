import { Module } from '@nestjs/common'
import { NotificationsService } from './notifications.service'
import { NotificationsGateway } from './notifications.gateway'
import { DrizzleModule } from 'src/drizzle/drizzle.module'
import { AuthModule } from 'src/auth/auth.module'
import { UsersModule } from 'src/users/users.module'

@Module({
  imports: [UsersModule, AuthModule, DrizzleModule],
  providers: [NotificationsGateway, NotificationsService],
  exports: [NotificationsService],
})
export class NotificationsModule {}
