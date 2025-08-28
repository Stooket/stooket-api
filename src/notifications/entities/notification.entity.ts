export class _Notification {
  id: string
  created_at: Date
  updated_at: Date
  status: 'sent' | 'pending' | 'read'
  receiver: string
  context: string
  content: {
    title: string
    message: string
    link?: string
    image?: string
  }
}

export class NotificationPayload {
  context: string
  content: {
    title: string
    message: string
    link?: string
    image?: string
  }
}
