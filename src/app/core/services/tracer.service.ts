import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { APP_CONFIG } from '../../../assets/config/app.config';
import { ENDPOINTS } from '../constants/endpoints.constant';



@Injectable({
  providedIn: 'root'
})
export class TracerService {

  constructor(private http: HttpClient) {}

  /**
   * POST: getTracerDetails
   * Full URL:
   * http://44.231.6.59:8089/IpMappingSolutions/TracerManagement?reportType=getTracerDetails
   */
  getTracerDetails(requestBody: any): Observable<any> {

    const url =
      `${APP_CONFIG.apiBaseUrl}${ENDPOINTS.URL_Get_tracer}`;

    return this.http.post<any>(url, requestBody);
  }
    getAllEmails(): Observable<any> {
    const url = `${APP_CONFIG.apiBaseUrl}${ENDPOINTS.URL_GET_ALL_EMAIL}`;
    return this.http.get<any>(url);
  }
 sendEmailApiData(formData: FormData) {
  const url = `${APP_CONFIG.apiBaseUrl}${ENDPOINTS.URL_SENT_EMAIL_API_DATA}`;
  return this.http.post(url, formData, { observe: 'response' });
}

  // sendEmailApiData(formData: FormData): Observable<any> {
  //   const url = `${APP_CONFIG.apiBaseUrl}${ENDPOINTS.URL_SENT_EMAIL_API_DATA}`;
  //   return this.http.post<any>(url, formData);
  // }
}
