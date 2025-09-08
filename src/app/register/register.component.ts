import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../services/api.service';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-register',
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.scss'],
  standalone: true,
  imports: [CommonModule, IonicModule, FormsModule]
})
export class RegisterComponent {
  name: string = '';
  email: string = '';
  phone: string = '';
  password: string = '';
  passwordConfirmation: string = '';
  errorMessage: string = '';

  constructor(
    private router: Router,
    private apiService: ApiService,
    private authService: AuthService
  ) {}

  onRegister() {
    if (this.validateForm()) {
      const userData = {
        name: this.name,
        email: this.email,
        phone: this.phone,
        password: this.password,
        password_confirmation: this.passwordConfirmation
      };

      this.apiService.register(userData).subscribe({
        next: (response: any) => {
          if (response.success) {
            // Navigate to OTP verification page
            this.router.navigate(['/otp-verification'], { state: { email: this.email } });
          } else {
            this.errorMessage = response.message || 'Registration failed';
          }
        },
        error: (error: any) => {
          console.error('Registration error:', error);
          this.errorMessage = error.error?.message || 'Registration failed. Please try again.';
        }
      });
    }
  }

  validateForm(): boolean {
    if (!this.name) {
      this.errorMessage = 'Please enter your full name';
      return false;
    }

    if (!this.email) {
      this.errorMessage = 'Please enter your email';
      return false;
    }

    if (!this.phone) {
      this.errorMessage = 'Please enter your phone number';
      return false;
    }

    if (!this.password) {
      this.errorMessage = 'Please enter a password';
      return false;
    }

    if (this.password.length < 8) {
      this.errorMessage = 'Password must be at least 8 characters';
      return false;
    }

    if (this.password !== this.passwordConfirmation) {
      this.errorMessage = 'Passwords do not match';
      return false;
    }

    this.errorMessage = '';
    return true;
  }

  onBackToLogin() {
    this.router.navigate(['/login']);
  }
}