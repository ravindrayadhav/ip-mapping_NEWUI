import { Injectable } from '@angular/core';

import { Observable } from 'rxjs';
import { ApiService } from './api.service';

@Injectable({ providedIn: 'root' })
export class DeviceManagementService {
  constructor(private api: ApiService) {}

  getDeviceManagementDetails(body: any): Observable<any> {
    return this.api.post<any, any>('URL_GET_DEVICE_MANAGEMENT_DATA', body);
  }
    deleteTracer(reqBody: any) {
    return this.api.post<any, any>('URL_Delete_Tracer', reqBody);
  }
  addDeviceManagementData(body: any) {
    return this.api.post<any, any>('URL_ADD_DEVICE_MANAGEMENT_DATA', body);
  }
  updateDeviceManagementData(body: any) {
  return this.api.post<any, any>('URL_UPDATE_DEVICE_MANAGEMENT_DATA', body);
}
 deleteDeviceManagementData(body: any): Observable<any> {
    return this.api.post<any, any>('URL_DELETE_DEVICE_MANAGEMENT_DATA', body);
  }
}
