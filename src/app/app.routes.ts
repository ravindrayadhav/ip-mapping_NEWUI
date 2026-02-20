import { Routes } from '@angular/router';
import { LayoutComponent } from '../app/core/layout/layout.component';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full',
  },
  {
    path: 'login', // Here we specify the full path
    loadChildren: () =>
      import('./feature/auth/login.routes').then((m) => m.default),
  },
  {
    path: '',
    component: LayoutComponent,
    children: [
      {
        path: 'summarys',
        canActivate: [authGuard],
        data: { permission: '/summarys/summary' },
        loadChildren: () =>
          import('./feature/component/summaryDashboard/summary.routes').then(
            (m) => m.SUMMARY_ROUTES
          ),
      },
      {
    path: 'dashboard',
    loadChildren: () =>
      import('./feature/component/home/home.routes').then((m) => m.HOME_ROUTES),
  },

     {
    path: 'Tracer/Tracer_',
    loadChildren: () =>
      import('./feature/component/tracer/tracer/tracer.routes').then((m) => m.TRACER_ROUTES),
  },
   {
    path: 'device/Device_Management',
    loadChildren: () =>
      import('./feature/component/device-management/devicemanagement.routes').then((m) => m.DEVICEMANGAGEMENT_ROUTES),
  },
  {
    path: 'Business/Busines_Dashboard',
    loadChildren: () =>
      import('./feature/component/business-dashboard/businessdashboard.routes').then((m) => m.BUSINESSDASHBOARD_ROUTES),
  },
      {
        path: 'access',
        canActivate: [authGuard],
        data: { permission: '/access-management' },
        loadChildren: () =>
          import(
            './feature/component/accessmanagement/accessmanagement.routes'
          ).then((m) => m.ACCESS_MANAGEMENT_ROUTES),
      },
    ],
  },
];
