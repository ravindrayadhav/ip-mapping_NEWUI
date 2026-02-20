import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DeviceManagementDeleteComponent } from './device-management-delete.component';

describe('DeviceManagementDeleteComponent', () => {
  let component: DeviceManagementDeleteComponent;
  let fixture: ComponentFixture<DeviceManagementDeleteComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DeviceManagementDeleteComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DeviceManagementDeleteComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
