import { BaseService } from './base.service';
import { customerRepository } from '../repositories/customer.repository';
import { adminService } from './admin.service';

export interface NotificationItem {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: string;
  read: boolean;
  createdAt: string;
  link?: string;
}

export class NotificationService extends BaseService {
  private notifications: NotificationItem[] = [];

  constructor() {
    super('NotificationService');
  }

  async sendCustomerNotification(params: {
    userId: string;
    title: string;
    message: string;
    type?: string;
    link?: string;
  }): Promise<NotificationItem> {
    this.logInfo('Sending notification to customer:', params.userId);

    const item: NotificationItem = {
      id: `notif-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      userId: params.userId,
      title: params.title,
      message: params.message,
      type: params.type || 'INFO',
      read: false,
      createdAt: new Date().toISOString(),
      link: params.link,
    };

    this.notifications.unshift(item);

    // Also persist into customer repo
    try {
      await customerRepository.addNotification({
        userId: params.userId,
        title: params.title,
        message: params.message,
        type: (params.type as any) || 'CONFIRMED',
      });
    } catch (e) {
      // Ignore if repo missing
    }

    return item;
  }

  async sendAdminNotification(params: {
    title: string;
    message: string;
    type?: 'INFO' | 'WARNING' | 'SUCCESS' | 'ALERT';
    category?: 'BOOKING' | 'VEHICLE' | 'LICENSE' | 'SYSTEM' | 'PAYMENT';
  }): Promise<void> {
    this.logInfo('Sending admin notification:', params.title);
    await adminService.addNotification({
      title: params.title,
      message: params.message,
      type: params.type || 'INFO',
      category: params.category || 'BOOKING',
    });
  }

  async getUserNotifications(userId: string): Promise<NotificationItem[]> {
    return this.notifications.filter((n) => n.userId === userId);
  }

  async markAsRead(notificationId: string): Promise<boolean> {
    const notif = this.notifications.find((n) => n.id === notificationId);
    if (notif) {
      notif.read = true;
      return true;
    }
    return false;
  }
}

export const notificationService = new NotificationService();
