import { TestBed } from '@angular/core/testing';

import { NotificationTrackerService } from './notification-tracker.service';

describe('NotificationTrackerService', () => {
  let service: NotificationTrackerService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(NotificationTrackerService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
