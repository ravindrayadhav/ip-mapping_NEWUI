import { inject } from '@angular/core';
import { Router, CanActivateFn } from '@angular/router';
import { LoginAuthService } from '../services/login-auth.service';

export const authGuard: CanActivateFn = (route) => {
  const auth = inject(LoginAuthService);
  const router = inject(Router);
  if (!auth.isLoggedIn()) {
    router.navigate(['/login']);
    return false;
  }
  const requiredPermission = route.data?.['permission'];
  if (!requiredPermission) return true;
  const permissions = auth.getPermissions();
  const allowed = permissions.some(
    (p) => requiredPermission.startsWith(p) || p.startsWith(requiredPermission)
  );
  if (allowed) return true;
  router.navigate(['/unauthorized']);
  return false;
};
