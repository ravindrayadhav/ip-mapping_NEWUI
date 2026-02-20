import { ToastService } from '../services/toast.service';
import { inject } from '@angular/core';
import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { catchError, throwError } from 'rxjs';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const toast = inject(ToastService);

  return next(req).pipe(
    catchError((err: HttpErrorResponse) => {
      if (err.status === 0) {
        toast.error("Network error — check your connection");
      } else if (err.status >= 500) {
        toast.error("Server error — please try later");
      } else if (err.status === 401) {
        toast.warning("Unauthorized — please login again");
      } else {
        toast.error(err.error?.message || "Unexpected error occurred");
      }

      return throwError(() => err);
    })
  );
};
