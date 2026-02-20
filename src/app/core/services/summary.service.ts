import { ApiService } from './api.service';
import { Injectable } from '@angular/core';
import { Observable, map } from 'rxjs';
interface VpmnCountry {
  vpmnCountry: string;
}
@Injectable({
  providedIn: 'root'
})
export class SummaryService {
  constructor(private api: ApiService) {}
  getVpmnCountries(): Observable<string[]> {
    return this.api
      .get<VpmnCountry[]>('GET_VPMN_COUNTRY')
      .pipe(
        map(res => res.map(item => item.vpmnCountry))
      );
  }
}
