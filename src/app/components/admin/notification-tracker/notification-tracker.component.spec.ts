import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NotificationTrackerComponent } from './notification-tracker.component';

describe('NotificationTrackerComponent', () => {
  let component: NotificationTrackerComponent;
  let fixture: ComponentFixture<NotificationTrackerComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NotificationTrackerComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(NotificationTrackerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
