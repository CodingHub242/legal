import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../services/api.service';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-otp-verification',
  templateUrl: './otp-verification.component.html',
  styleUrls: ['./otp-verification.component.scss'],
  standalone: true,
  imports: [CommonModule, IonicModule, FormsModule]
})
export class OtpVerificationComponent implements OnInit {
  otp: string = '';
  errorMessage: string = '';
  isVerifying: boolean = false;
  isResending: boolean = false;
  countdown: number = 0;
  email: string = '';
  private countdownInterval: any;

  constructor(
    private router: Router,
    private apiService: ApiService,
    private authService: AuthService
  ) { }

  ngOnInit() {
    // Get email from navigation state or localStorage
    const navigation = this.router.getCurrentNavigation();
    if (navigation?.extras?.state?.['email']) {
      this.email = navigation.extras.state['email'];
      // Store email in localStorage as backup
      localStorage.setItem('otpEmail', this.email);
    } else if (localStorage.getItem('otpEmail')) {
      // Fallback to localStorage if navigation state is lost (e.g., page refresh)
      this.email = localStorage.getItem('otpEmail') || '';
    } else {
      // Redirect to register if no email is provided
      this.router.navigate(['/register']);
    }
    
    console.log(this.email);
    // Start countdown for resend button
    this.startCountdown();
  }

  onOtpInput(event: any) {
    // Auto-submit when 6 digits are entered
    if (this.otp.length === 6) {
      this.verifyOtp();
    }
  }

  verifyOtp() {
    if (!this.otp || this.otp.length !== 6) {
      this.errorMessage = 'Please enter a 6-digit code';
      return;
    }

    this.isVerifying = true;
    this.errorMessage = '';

    const otpData = {
      email: this.email,
      otp: this.otp
    };

    this.apiService.verifyOtp(otpData).subscribe({
      next: (response: any) => {
        this.isVerifying = false;
        if (response.success) {
          // Remove email from localStorage after successful verification
          localStorage.removeItem('otpEmail');
          // Store user data and token in auth service
          this.authService.setCurrentUser(response.data.user, response.data.token);
          // Navigate to services page
          this.router.navigate(['/services']);
        } else {
          this.errorMessage = response.message || 'Verification failed';
        }
      },
      error: (error: any) => {
        this.isVerifying = false;
        console.error('Verification error:', error);
        this.errorMessage = error.error?.message || 'Verification failed. Please try again.';
      }
    });
  }

  resendOtp() {
    if (this.countdown > 0) {
      return; // Prevent resending if countdown is active
    }

    this.isResending = true;
    this.errorMessage = '';

    const resendData = {
      email: this.email
    };

    this.apiService.resendOtp(resendData).subscribe({
      next: (response: any) => {
        this.isResending = false;
        if (response.success) {
          // Start countdown for resend button
          this.startCountdown();
          // In a real app, you would show a success message
          // For now, we'll just log it
          console.log('OTP resent successfully');
        } else {
          this.errorMessage = response.message || 'Failed to resend OTP';
        }
      },
      error: (error: any) => {
        this.isResending = false;
        console.error('Resend OTP error:', error);
        this.errorMessage = error.error?.message || 'Failed to resend OTP. Please try again.';
      }
    });
  }

  startCountdown() {
    this.countdown = 60; // 60 seconds
    this.countdownInterval = setInterval(() => {
      this.countdown--;
      if (this.countdown <= 0) {
        clearInterval(this.countdownInterval);
      }
    }, 1000);
  }

  goBack() {
    this.router.navigate(['/register']);
  }

  ngOnDestroy() {
    // Clear interval on component destroy
    if (this.countdownInterval) {
      clearInterval(this.countdownInterval);
    }
    // Note: We don't remove the email from localStorage here because the user might
    // navigate away temporarily and come back to complete verification
  }
}