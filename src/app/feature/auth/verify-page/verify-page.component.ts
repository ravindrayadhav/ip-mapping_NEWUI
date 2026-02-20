import { Component } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';

@Component({
  selector: 'app-verify-page',
  standalone: true,
   imports: [FormsModule,ReactiveFormsModule ],
  templateUrl: './verify-page.component.html',
  styleUrl: './verify-page.component.scss'
})
export class VerifyPageComponent {
captchaText: string = '';
  enteredCaptcha: string = '';
  // landingUrl:any='/Business/Busines_Dashboard';
  landingUrl:any;
constructor(private router:Router,

   ) { }
  ngOnInit(): void {
    // this.landingUrl=sessionStorage.getItem('landingUrl');
    this.generateCaptcha();
  }

  generateCaptcha(): void {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    this.captchaText = Array.from({ length: 6 }, () => chars.charAt(Math.floor(Math.random() * chars.length))).join('');
  }

 verifyCaptcha(): void {
  console.log('verifyCaptcha called');

  if (this.enteredCaptcha === this.captchaText) {
    console.log('Captcha matched');
    this.router.navigate(['/dashboard']);
  } else {
    alert('Incorrect CAPTCHA, please try again.');
    this.enteredCaptcha = '';
    this.generateCaptcha();
  }
}

}
