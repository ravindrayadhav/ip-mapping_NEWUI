import { Injectable } from '@angular/core';
import { ApiService } from './api.service';
import { tap } from 'rxjs/operators';
export interface LoginResponse {
  status: string;
  msg: string;
  JSESSIONID: string;
  landingUrl: string;
  roles: Role[];
}

export interface Role {
  id: string;
  children?: Role[];
  url?: string;
}
@Injectable({
  providedIn: 'root',
})
export class LoginAuthService {
  constructor(private api: ApiService) {}

  login(username: string, password: string) {
    return this.api
      .get<LoginResponse>('URL_APP_LOGIN', {
        username,
        password,
      })
      .pipe(
        tap((res) => {
          if (res.status === 'true') {
            localStorage.setItem('SESSION', JSON.stringify(res));
            localStorage.setItem('JSESSIONID', res.JSESSIONID);

            const permissions = this.extractAllUrls(res.roles);
            localStorage.setItem('PERMISSIONS', JSON.stringify(permissions));
            localStorage.setItem('LANDING_URL', res.landingUrl);
          }
        })
      );
  }

  logout() {
    localStorage.clear();
  }

  isLoggedIn(): boolean {
    return !!localStorage.getItem('SESSION');
  }

  getPermissions(): string[] {
    return JSON.parse(localStorage.getItem('PERMISSIONS') || '[]');
  }

  private extractAllUrls(data: any[]): string[] {
    const paths = new Set<string>();

    const traverse = (items: any[]) => {
      for (const item of items) {
        if (item.url) {
          paths.add(item.url.trim());
        }
        if (item.children) {
          traverse(item.children);
        }
      }
    };
    traverse(data);
    return Array.from(paths);
  }
}
