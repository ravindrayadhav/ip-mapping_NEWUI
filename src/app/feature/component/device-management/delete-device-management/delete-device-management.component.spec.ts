import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DeleteDeviceManagementComponent } from './delete-device-management.component';

describe('DeleteDeviceManagementComponent', () => {
  let component: DeleteDeviceManagementComponent;
  let fixture: ComponentFixture<DeleteDeviceManagementComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DeleteDeviceManagementComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DeleteDeviceManagementComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
