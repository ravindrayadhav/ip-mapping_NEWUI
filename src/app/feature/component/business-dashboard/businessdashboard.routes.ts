import { Routes } from '@angular/router';
import { BusinessDashboardComponent } from './business-dashboard/business-dashboard.component';
export const BUSINESSDASHBOARD_ROUTES: Routes = [
  {
               path: '',
               children: [
                 {
                   path: '',
                   component:BusinessDashboardComponent,
                 }
               ]
             },
]
