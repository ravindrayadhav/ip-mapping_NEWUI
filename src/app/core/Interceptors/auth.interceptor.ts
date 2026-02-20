import { HttpInterceptorFn } from '@angular/common/http';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const session = localStorage.getItem('JSESSIONID');

  if (session) {
    req = req.clone({
      setHeaders: {
        'X-Requested-With': 'XMLHttpRequest',
        'JSESSIONID': session
      }
    });
  }

  return next(req);
};
