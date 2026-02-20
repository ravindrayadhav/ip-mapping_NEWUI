import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ENDPOINTS } from '../constants/endpoints.constant';
import { APP_CONFIG } from '../../../assets/config/app.config';

// keep your existing exports (ENDPOINTS, APP_CONFIG) wherever you store them
// import { ENDPOINTS, APP_CONFIG } from 'src/app/.../your-config-file';

@Injectable({
  providedIn: 'root'
})
export class DynamicFilterServiceService {

  constructor(private http: HttpClient) {}

  /**
   * API:
   * http://44.231.6.59:8089/IpMappingSolutions/TracerManagement?reportType=getDeviceIpsByType&originatingType=<originType>
   */
  getOriginatingIps(originType: string): Observable<any[]> {
    const url =
      `${APP_CONFIG.apiBaseUrl}${ENDPOINTS.URL_GET_Origineting}${encodeURIComponent(originType)}`;

    return this.http.get<any[]>(url);
  }
}
