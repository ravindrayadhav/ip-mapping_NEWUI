import { Component } from '@angular/core';
import { DynamicFilterComponent } from '../../../../shared/dynamic-filter/dynamic-filter.component';
import { TracerTableComponent } from '../tracer-table/tracer-table.component';

@Component({
  selector: 'app-tracer',
  standalone: true,
  imports: [DynamicFilterComponent, TracerTableComponent],
  templateUrl: './tracer.component.html',
  styleUrl: './tracer.component.scss'
})
export class TracerComponent {

  requestBody: any = null; // ✅ start/reset as null

  onSearch(filters: any) {
    // ✅ Map your filter output to API request keys
    this.requestBody = this.buildRequestBody(filters);
  }

  onReset() {
    // ✅ Reset -> table should clear itself
    this.requestBody = null;
  }

  private buildRequestBody(filters: any) {
    return {
      imei: filters?.imei || null,
      imsi: filters?.imsi || null,
      msisdn: filters?.msisdn || null,

      privateIp: filters?.privateIp || null,
      privatePort: filters?.privatePort || null,

      translatedIp: filters?.translatedIp || null,
      translatedPort: filters?.translatedPort || null,

      destinationIp: filters?.destinationIp || null,
      destinationPort: filters?.destinationPort || null,
      destinationUrl: filters?.destinationUrl || null,

      ratType: filters?.ratType || null,
      originatingType: filters?.originatingType || null,
      originatingIp: filters?.originatingIp || null,

      startDate: filters?.startDate || null,
      startTime: filters?.startTime || null,
      endDate: filters?.endDate || null,
      endTime: filters?.endTime || null
    };
  }
}
