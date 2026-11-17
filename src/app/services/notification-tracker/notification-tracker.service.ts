
import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { ReleaseVersionsService } from
  'src/app/services/release-versions/release-versions.service';

export interface NotificationState {
  visible: boolean;
  processing: boolean;
  completed: boolean;
  totalRecipients: number;
  sentCount: number;
  failedCount: number;
  status: string;
  message: string;
  errors: string[];
}

@Injectable({
  providedIn: 'root'
})
export class NotificationTrackerService {

  private notificationSubject = new BehaviorSubject<NotificationState | null>(null);

  notification$ = this.notificationSubject.asObservable();

  constructor(
    private releaseVersionsService: ReleaseVersionsService
  ) {}

  startNotification(
    releasePackageId: string,
    releaseVersionId: string,
    data: any
  ): void {

    const initialState: NotificationState = {
      visible: true,
      processing: true,
      completed: false,
      totalRecipients: 0,
      sentCount: 0,
      failedCount: 0,
      status: 'PROCESSING',
      message: 'Sending email notifications...',
      errors: []
    };

    this.notificationSubject.next(initialState);

    // The subscription is owned by this root-level service,
    // not by the publishing modal.
    this.releaseVersionsService.notify(
      releasePackageId,
      releaseVersionId,
      data
    ).subscribe({

      next: (response: any) => {

        const status = response.status;
        const sent = response.sentCount ?? 0;
        const failed = response.failedCount ?? 0;
        const total = response.totalRecipients ?? 0;

        let message = 'Email notification processing completed.';

        if (status === 'SUCCESS') {
          message = `All ${sent} email notifications were sent successfully.`;
        } else if (status === 'PARTIAL_SUCCESS') {
          message = `${sent} emails sent successfully and ${failed} failed.`;
        } else if (status === 'NO_RECIPIENTS') {
          message = 'No eligible affiliates were found.';
        } else if (status === 'FAILED') {
          message = `Email notification failed. ${failed} emails could not be sent.`;
        } else if (status === 'ALREADY_NOTIFIED') {
          message = 'Affiliates have already been notified.';
        }

        this.notificationSubject.next({
          visible: true,
          processing: false,
          completed: true,
          totalRecipients: total,
          sentCount: sent,
          failedCount: failed,
          status,
          message,
          errors: response.errors ?? []
        });

      },

      error: (error) => {

        console.error('Email notification failed', error);

        this.notificationSubject.next({
          visible: true,
          processing: false,
          completed: true,
          totalRecipients: 0,
          sentCount: 0,
          failedCount: 0,
          status: 'UNKNOWN',
          message: 'Email notification request failed or timed out. Actual delivery status is unknown.',
          errors: []
        });

      }

    });
  }

  dismiss(): void {

    const current = this.notificationSubject.value;

    if (!current) {
      return;
    }

    if (current.processing) {

      // Hide only the toaster.
      // Do not unsubscribe or cancel the HTTP request.
      this.notificationSubject.next({
        ...current,
        visible: false
      });

    } else {

      // Completed notification can be cleared.
      this.notificationSubject.next(null);

    }
  }
}
