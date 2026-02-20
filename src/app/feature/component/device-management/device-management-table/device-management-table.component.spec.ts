import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DeviceManagementTableComponent } from './device-management-table.component';

describe('DeviceManagementTableComponent', () => {
  let component: DeviceManagementTableComponent;
  let fixture: ComponentFixture<DeviceManagementTableComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DeviceManagementTableComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DeviceManagementTableComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
