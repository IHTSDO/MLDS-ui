
import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';

import { ReleaseVersionsService } from
  'src/app/services/release-versions/release-versions.service';

import { NotificationTrackerService } from
  'src/app/services/notification-tracker/notification-tracker.service';

import { ModalComponent } from '../../common/modal/modal.component';

@Component({
  selector: 'app-take-online-modal',
  imports: [CommonModule, FormsModule, ModalComponent],
  templateUrl: './take-online-modal.component.html',
  styleUrl: './take-online-modal.component.scss'
})
export class TakeOnlineModalComponent {

  @Input() releasePackage: any;
  @Input() releaseVersion: any;

  notify = {
    notifyAffiliates: false
  };

  alerts: { type: string; msg: string }[] = [];

  submitting = false;

  constructor(
    public activeModal: NgbActiveModal,
    private releaseVersionsService: ReleaseVersionsService,
    private notificationTrackerService: NotificationTrackerService
  ) {}

  ok(): void {

    if (this.submitting) {
      return;
    }

    this.submitting = true;
    this.alerts = [];

    // Determine whether email notification is selected.
    const shouldNotify =
      this.notify.notifyAffiliates &&
      !this.releaseVersion.notified;

    const payload = {
      ...this.releaseVersion,
      releaseType: 'online',
      notified: this.releaseVersion.notified
    };

    // Step 1: Publish the release version.
    this.releaseVersionsService.update(
      this.releasePackage.releasePackageId,
      this.releaseVersion.releaseVersionId,
      payload
    ).subscribe({

      next: (updateResult) => {

        // Step 2: Start notification using the global service.
        if (shouldNotify) {

          this.notificationTrackerService.startNotification(
            String(this.releasePackage.releasePackageId),
            String(this.releaseVersion.releaseVersionId),
            this.releaseVersion
          );

        }

        // Step 3: Close the publishing modal immediately.
        // The notification request continues independently.
        this.submitting = false;

        this.activeModal.close(updateResult);

      },

      error: (error) => {

        console.error(
          'Failed to publish release version',
          error
        );

        this.submitting = false;

        this.alerts.push({
          type: 'danger',
          msg: 'Unable to publish the release version. Please try again.'
        });

      }

    });
  }

  close(): void {

    if (this.submitting) {
      return;
    }

    this.activeModal.dismiss();
  }

}
