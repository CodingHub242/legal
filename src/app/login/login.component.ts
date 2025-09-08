import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../services/auth.service';
import { ApiService } from '../services/api.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss'],
  standalone: true,
  imports: [CommonModule, IonicModule, FormsModule]
})
export class LoginComponent {
  username: string = '';
  password: string = '';
  rememberMe: boolean = false;
  errorMessage: string = '';

  constructor(
    private router: Router,
    private authService: AuthService,
    private apiService: ApiService
  ) {}

  onLogin() {
    if (this.username && this.password) {
      const loginData = {
        email: this.username, // Using username as email for simplicity
        password: this.password
      };

      this.apiService.login(loginData).subscribe({
        next: (response: any) => {
          if (response.success) {
            // Store user data and token in auth service
            this.authService.setCurrentUser(response.data.user, response.data.token);
            // Navigate to services page
            this.router.navigate(['/services']);
          } else {
            this.errorMessage = response.message || 'Login failed';
          }
        },
        error: (error: any) => {
          console.error('Login error:', error);
          this.errorMessage = error.error?.message || 'Login failed. Please try again.';
        }
      });
    } else {
      this.errorMessage = 'Please enter both username and password';
    }
  }

  onAdminLogin() {
    this.router.navigate(['/admin-login']);
  }

  navigateToRegister() {
    this.router.navigate(['/register']);
  }
}
