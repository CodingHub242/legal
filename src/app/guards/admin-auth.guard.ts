import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { CanActivate } from '@angular/router';
import { AuthService } from '../services/auth.service';

@Injectable({
  providedIn: 'root'
})
export class AdminAuthGuard implements CanActivate {
  constructor(private authService: AuthService, private router: Router) {}

  canActivate(): boolean {
    // Check if user is logged in and is an admin
    if (this.authService.isLoggedIn() && this.authService.isAdmin()) {
      return true;
    }
    // Check if user is logged in but not an admin
    else if (this.authService.isLoggedIn() && !this.authService.isAdmin()) {
      // Regular user logged in, redirect to services page
      this.router.navigate(['/services']);
      return false;
    }
    // No user logged in, redirect to admin login page
    else {
      this.router.navigate(['/admin-login']);
      return false;
    }
  }
}