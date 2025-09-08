import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../services/auth.service';
import { ApiService } from '../services/api.service';

@Component({
  selector: 'app-admin-login',
  templateUrl: './admin-login.component.html',
  styleUrls: ['./admin-login.component.scss'],
  standalone: true,
  imports: [CommonModule, IonicModule, FormsModule]
})
export class AdminLoginComponent {
  username: string = '';
  password: string = '';
  rememberMe: boolean = false;
  errorMessage: string = '';
  currentUser: any;

  constructor(
    private authService: AuthService,
    private router: Router,
    private apiService: ApiService
  ) { }

  ngOnInit() {
    this.currentUser = this.authService.getCurrentUser();

    // If user is already logged in, redirect based on role
    if (this.currentUser) {
      if (this.authService.isAdmin()) {
        this.router.navigate(['/admin-dashboard']);
      } else {
        this.router.navigate(['/services']);
      }
    }
  }
  onLogin() {
    const loginData = {
      email: this.username, // Using username as email for simplicity
      password: this.password
    };

    this.apiService.login(loginData).subscribe({
      next: (response: any) => {
        if (response.success) {
          // Store user data and token in auth service
          this.authService.setCurrentUser(response.data.user, response.data.token);
          // Check if the logged in user is an admin
          if (this.authService.isAdmin()) {
            this.router.navigate(['/admin-dashboard']);
          } else {
            // If it's a regular user, redirect to services
            this.router.navigate(['/services']);
            this.errorMessage = 'Access denied. Admin privileges required.';
          }
        } else {
          this.errorMessage = response.message || 'Login failed';
        }
      },
      error: (error: any) => {
        console.error('Login error:', error);
        this.errorMessage = error.error?.message || 'Login failed. Please try again.';
      }
    });
  }

  onBackToUserLogin() {
    this.router.navigate(['/login']);
  }

  navigateToAdminRegister() {
    this.router.navigate(['/admin-register']);
  }
}