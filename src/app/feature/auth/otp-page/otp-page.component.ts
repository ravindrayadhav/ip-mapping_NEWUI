import { Component } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';

@Component({
  selector: 'app-otp-page',
  standalone: true,
  imports: [FormsModule,ReactiveFormsModule ],
  templateUrl: './otp-page.component.html',
  styleUrl: './otp-page.component.scss'
})
export class OtpPageComponent {
 otp: string[] = ['', '', '', ''];
 constructor(private router:Router,
   
   ) { }
  autoFocus(event: any, nextIndex: number) {
    const input = event.target;
    if (input.value && input.nextElementSibling) {
      input.nextElementSibling.focus();
    }
  }

  submitOtp() {
    const fullOtp = this.otp.join('');
    if (fullOtp.length === 4) {
      console.log('OTP Submitted:', fullOtp);
       this.router.navigate(['/login/verify-page'])
      // Add your verification logic here
    } else {
      alert('Please enter a 4-digit OTP');
    }
  }

  resendOtp() {
    // Logic to resend OTP
    console.log('OTP Resent');
  }
}
