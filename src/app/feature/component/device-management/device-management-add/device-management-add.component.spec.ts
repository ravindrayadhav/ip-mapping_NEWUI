import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DeviceManagementAddComponent } from './device-management-add.component';

describe('DeviceManagementAddComponent', () => {
  let component: DeviceManagementAddComponent;
  let fixture: ComponentFixture<DeviceManagementAddComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DeviceManagementAddComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DeviceManagementAddComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
