import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TracerTableComponent } from './tracer-table.component';

describe('TracerTableComponent', () => {
  let component: TracerTableComponent;
  let fixture: ComponentFixture<TracerTableComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TracerTableComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TracerTableComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
