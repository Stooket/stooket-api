import { IsEnum, IsJSON, IsNotEmpty, IsOptional, IsString, IsUUID } from 'class-validator'
import { notificationSenderTypeEnum } from 'src/drizzle/schema'

export class CreateNotificationDto {
  context: string
  content: {
    title: string
    message: string
    link?: string
  }
}
