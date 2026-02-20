import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AddDeviceManagementComponent } from './add-device-management.component';

describe('AddDeviceManagementComponent', () => {
  let component: AddDeviceManagementComponent;
  let fixture: ComponentFixture<AddDeviceManagementComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AddDeviceManagementComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AddDeviceManagementComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
