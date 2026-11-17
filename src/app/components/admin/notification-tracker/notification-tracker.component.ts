
import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  NotificationState,
  NotificationTrackerService
} from 'src/app/services/notification-tracker/notification-tracker.service';

@Component({
  selector: 'app-notification-tracker',
  standalone: true,
  imports: [CommonModule,FormsModule],
  templateUrl: './notification-tracker.component.html',
  styleUrl: './notification-tracker.component.scss'
})
export class NotificationTrackerComponent {

  notification: NotificationState | null = null;

  constructor(
    private notificationTrackerService: NotificationTrackerService
  ) {

    this.notificationTrackerService.notification$.subscribe(
      state => {
        this.notification = state;
      }
    );

  }

  dismiss(): void {
    this.notificationTrackerService.dismiss();
  }

  get progressPercentage(): number {

    if (!this.notification ||
        this.notification.totalRecipients === 0) {
      return 0;
    }

    return (
      this.notification.sentCount /
      this.notification.totalRecipients
    ) * 100;
  }
}
