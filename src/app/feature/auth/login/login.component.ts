import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormGroup,
  FormControl,
  Validators,
  ReactiveFormsModule,
} from '@angular/forms';
import { Router } from '@angular/router';

import { LoginAuthService } from '../../../core/services/login-auth.service';
import { ToastService } from '../../../core/services/toast.service';
import { MATERIAL_IMPORTS } from '../../../shared/material/material.imports';
@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MATERIAL_IMPORTS],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss',
})
export class LoginComponent {
  hide = true;
  isLoading = false;
  submitted = false;
  loginForm = new FormGroup({
    username: new FormControl('', Validators.required),
    password: new FormControl('', Validators.required),
  });
  constructor(
    private auth: LoginAuthService,
    private router: Router,
    private toast: ToastService
  ) {}
 onSubmit(): void {
  this.submitted = true;

  if (this.loginForm.invalid) {
    this.loginForm.markAllAsTouched();
    this.toast.warning('Please enter username and password');
    this.submitted = false;
    return;
  }

  const { username, password } = this.loginForm.value;
  this.isLoading = true;

  this.auth.login(username!, password!).subscribe({
    next: (response: any) => {
      this.isLoading = false;

      // ✅ success
      if (response?.status === 'true') {
        this.toast.success(response?.msg || 'Login Success');

        // ✅ store session data (your full block)
        sessionStorage.setItem('ecowas_user_roles', JSON.stringify(response.roles));
        sessionStorage.setItem('jsessionId', response.JSESSIONID);

        sessionStorage.setItem('user_name', response.userName);
        sessionStorage.setItem('emailId', response.emailId);
        sessionStorage.setItem('user_type', '');

        sessionStorage.setItem('userCommunity', response.community);
        sessionStorage.setItem('homeCountryNameWithOp', response.homeCountryNameWithOp);
        sessionStorage.setItem('homeTadg', response.homeTadg);
        sessionStorage.setItem('homeCountry', response.homeCountry);
        sessionStorage.setItem('homeOp', response.homeOp);

        sessionStorage.setItem('isSuperUser', response.isSuperUser);
        sessionStorage.setItem('landingUrl', response.landingUrl);

        // ✅ navigate to OTP page
        this.router.navigateByUrl('/login/otp-page');

      } else {
        // ❌ failed
        this.toast.error(response?.msg || 'Invalid username or password');
      }

      this.submitted = false;
    },
    error: () => {
      this.isLoading = false;
      this.submitted = false;
      this.toast.error('Server error. Please try again.');
    },
  });
}
 extractAllPaths(data: any[], currentPath: string = ''): string[] {
  const paths: string[] = [];

  const traverse = (items: any[], basePath: string) => {
    for (const item of items) {
      // If url exists, that is the actual route
      if (item?.url) {
        paths.push(item.url);
      }

      // If no url, build a fallback path using id
      const fullPath = item?.url ? '' : `${basePath}/${item?.id ?? ''}`;

      // Traverse children
      if (Array.isArray(item?.children) && item.children.length > 0) {
        traverse(item.children, item?.url ? '' : fullPath);
      }
    }
  };

  traverse(data, currentPath);

  // remove duplicates
  return Array.from(new Set(paths)).filter(Boolean);
}

}
