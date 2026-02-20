import { TestBed } from '@angular/core/testing';

import { DynamicFilterServiceService } from './dynamic-filter-service.service';

describe('DynamicFilterServiceService', () => {
  let service: DynamicFilterServiceService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(DynamicFilterServiceService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
