import { Routes } from '@angular/router';
import { DeviceManagementComponent } from './device-management/device-management.component';


export const DEVICEMANGAGEMENT_ROUTES: Routes = [
 {
              path: '',
              children: [
                {
                  path: '',
                  component:DeviceManagementComponent,
                }
              ]
            },
]
