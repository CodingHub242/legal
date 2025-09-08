import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../services/api.service';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-admin-register',
  templateUrl: './admin-register.component.html',
  styleUrls: ['./admin-register.component.scss'],
  standalone: true,
  imports: [CommonModule, IonicModule, FormsModule]
})
export class AdminRegisterComponent {
  name: string = '';
  email: string = '';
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
        phone: '',
        password: this.password,
        password_confirmation: this.passwordConfirmation,
        role: 'admin'
      };

      this.apiService.register(userData).subscribe({
        next: (response: any) => {
          if (response.success) {
            // Store user data and token in auth service
            this.authService.setCurrentUser(response.data.user, response.data.token);
            // Navigate to admin services page
            this.router.navigate(['/admin-services']);
          } else {
            this.errorMessage = response.message || 'Admin registration failed';
          }
        },
        error: (error: any) => {
          console.error('Admin registration error:', error);
          this.errorMessage = error.error?.message || 'Admin registration failed. Please try again.';
        }
      });
    }
  }

  validateForm(): boolean {
    if (!this.name) {
      this.errorMessage = 'Please enter admin\'s full name';
      return false;
    }

    if (!this.email) {
      this.errorMessage = 'Please enter admin\'s email';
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

  onBackToAdminLogin() {
    this.router.navigate(['/admin-login']);
  }
}