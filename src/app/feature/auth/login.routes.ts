import { LoginComponent } from './login/login.component';
import { Routes } from '@angular/router';
import { OtpPageComponent } from './otp-page/otp-page.component';
import { VerifyPageComponent } from './verify-page/verify-page.component';

const routes: Routes = [
  {
    path: '',
    component: LoginComponent,
  },
  {
             path: '',
             children: [
               {
                 path: 'otp-page',
                 component: OtpPageComponent, 
               }
             ]
           },
           {
             path: '',
             children: [
               {
                 path: 'verify-page',
                 component: VerifyPageComponent, 
               }
             ]
           },
          

];

export default routes;
