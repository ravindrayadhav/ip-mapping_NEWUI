// import { Injectable } from '@angular/core';
// import { HttpClient } from '@angular/common/http';
// import { Observable } from 'rxjs';
// import { ENDPOINTS, EndpointKey } from '../constants/endpoints.constant';
// import { environment } from '../../../environments/environment';
// @Injectable({ providedIn: 'root' })
// export class ApiService {
//   constructor(private http: HttpClient) {}
//   private buildUrl(key: EndpointKey, params?: Record<string, any>): string {
//     const base = environment.apiBaseUrl.replace(/\/$/, '');
//     let url = base + '/' + ENDPOINTS[key];
//     if (params && Object.keys(params).length > 0) {
//       const qp = new URLSearchParams();
//       Object.entries(params).forEach(([k, v]) => {
//         if (v !== null && v !== undefined) {
//           qp.append(k, String(v));
//         }
//       });
//       url += url.includes('?') ? '&' + qp.toString() : '?' + qp.toString();
//     }
//     return url;
//   }
//   get<T>(key: EndpointKey, params?: Record<string, any>): Observable<T> {
//     return this.http.get<T>(this.buildUrl(key, params));
//   }
//   post<Req = any, Res = any>(
//     key: EndpointKey,
//     body: Req,
//     params?: Record<string, any>
//   ): Observable<Res> {
//     return this.http.post<Res>(this.buildUrl(key, params), body);
//   }
// }
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ENDPOINTS, EndpointKey } from '../constants/endpoints.constant';
import { APP_CONFIG } from '../../../assets/config/app.config';

@Injectable({ providedIn: 'root' })
export class ApiService {

  constructor(private http: HttpClient) {}

  private buildUrl(key: EndpointKey, params?: Record<string, any>): string {
    const base = APP_CONFIG.apiBaseUrl.replace(/\/$/, '');
    let url = base + '/' + ENDPOINTS[key];

    if (params && Object.keys(params).length > 0) {
      const qp = new URLSearchParams();
      Object.entries(params).forEach(([k, v]) => {
        if (v !== null && v !== undefined) qp.append(k, String(v));
      });
      url += url.includes('?') ? '&' + qp.toString() : '?' + qp.toString();
    }

    return url;
  }

  get<T>(key: EndpointKey, params?: Record<string, any>): Observable<T> {
    return this.http.get<T>(this.buildUrl(key, params));
  }

  post<Req, Res>(
    key: EndpointKey,
    body: Req,
    params?: Record<string, any>
  ): Observable<Res> {
    return this.http.post<Res>(this.buildUrl(key, params), body);
  }
}
