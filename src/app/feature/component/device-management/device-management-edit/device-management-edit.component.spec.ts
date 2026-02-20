import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DeviceManagementEditComponent } from './device-management-edit.component';

describe('DeviceManagementEditComponent', () => {
  let component: DeviceManagementEditComponent;
  let fixture: ComponentFixture<DeviceManagementEditComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DeviceManagementEditComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DeviceManagementEditComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
