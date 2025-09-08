import { Injectable } from '@angular/core';

export interface User {
  id: number;
  name: string;
  email: string;
  role: 'user' | 'admin';
  is_verified?: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private isAuthenticated = false;
  private currentUser: User | null = null;
  private token: string | null = null;
  private rememberMe = false;
  private sessionTimeout: any;
  private readonly SESSION_TIMEOUT = 60 * 60 * 1000; // 1 hour in milliseconds

  constructor() {
    // Check if user was previously logged in with "remember me"
    this.checkRememberedUser();
  }

  // Set current user and token
  setCurrentUser(user: any, token: string): void {
    this.isAuthenticated = true;
    this.currentUser = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role || 'user', // Default to 'user' if role is not provided
      is_verified: user.is_verified || false
    };
    this.token = token;
    
    // Store user data if "remember me" is checked
    if (this.rememberMe) {
      this.storeUserData(this.currentUser, token);
    } else {
      // Store in sessionStorage for session only
      this.storeUserData(this.currentUser, token);
    }
    
    // Start session timeout if "remember me" is not checked
    if (!this.rememberMe) {
      this.startSessionTimeout();
    }
    
    console.log('User logged in:', this.currentUser, 'Token:', token);
  }

  // Login method with remember me option
  login(username: string, password: string, rememberMe: boolean = false): boolean {
    // This method is for demo purposes only
    // In a real app, this would make an API call to authenticate the user
    if (username && password) {
      this.isAuthenticated = true;
      this.rememberMe = rememberMe;
      
      // For demo, treat 'admin' as admin user, others as regular users
      const role = username === 'admin' ? 'admin' : 'user';
      this.currentUser = {
        id: 1, // Default ID for demo
        name: username,
        email: `${username}@example.com`, // Default email for demo
        role: role,
        is_verified: true // Default to verified for demo
      };
      
      // Store user data if "remember me" is checked
      if (rememberMe) {
        this.storeUserData(this.currentUser, 'demo-token');
      }
      
      // Start session timeout if "remember me" is not checked
      if (!rememberMe) {
        this.startSessionTimeout();
      }
      
      console.log('User logged in:', username, 'Role:', role, 'Remember Me:', rememberMe);
      return true;
    }
    return false;
  }

  // Logout method
  logout(): void {
    this.isAuthenticated = false;
    this.currentUser = null;
    this.token = null;
    this.rememberMe = false;
    
    // Clear stored user data
    localStorage.removeItem('rememberedUser');
    sessionStorage.removeItem('currentUser');
    
    // Clear session timeout
    this.clearSessionTimeout();
    
    console.log('User logged out');
  }

  // Check if user is authenticated
  isLoggedIn(): boolean {
    return this.isAuthenticated && this.currentUser !== null;
  }

  // Get current user
  getCurrentUser(): User | null {
    return this.currentUser || null;
  }

  // Get authentication token
  getToken(): string | null {
    return this.token || null;
  }

  // Check if current user is verified
  isVerified(): boolean {
    return this.currentUser?.is_verified === true || false;
  }

  // Check if current user is admin
  isAdmin(): boolean {
    return this.currentUser?.role === 'admin' || false;
  }

  // Register method
  register(username: string, email: string, password: string): boolean {
    // In a real app, this would make an API call to register the user
    // For demo purposes, we'll just check for valid inputs
    if (username && email && password) {
      console.log('User registered:', username, email);
      return true;
    }
    return false;
  }

  // Check if user was previously logged in with "remember me"
  private checkRememberedUser() {
    // First check localStorage for remembered user
    const rememberedUser = localStorage.getItem('rememberedUser');
    if (rememberedUser) {
      try {
        const userData = JSON.parse(rememberedUser);
        this.isAuthenticated = true;
        this.rememberMe = true;
        this.currentUser = userData.user;
        this.token = userData.token;
        console.log('User restored from localStorage:', this.currentUser);
        return;
      } catch (e) {
        console.error('Error parsing remembered user data:', e);
      }
    }
    
    // Then check sessionStorage for current session
    const currentUser = sessionStorage.getItem('currentUser');
    if (currentUser) {
      try {
        const userData = JSON.parse(currentUser);
        this.isAuthenticated = true;
        this.rememberMe = false;
        this.currentUser = userData.user;
        this.token = userData.token;
        // Start session timeout for session storage users
        this.startSessionTimeout();
        console.log('User restored from sessionStorage:', this.currentUser);
        return;
      } catch (e) {
        console.error('Error parsing current user data:', e);
      }
    }
    
    console.log('No stored user data found');
  }

  // Store user data based on "remember me" setting
  private storeUserData(user: User, token: string) {
    const userData = { user, token };
    
    if (this.rememberMe) {
      // Store in localStorage for "remember me"
      localStorage.setItem('rememberedUser', JSON.stringify(userData));
    } else {
      // Store in sessionStorage for session only
      sessionStorage.setItem('currentUser', JSON.stringify(userData));
    }
  }

  // Start session timeout
  private startSessionTimeout() {
    this.clearSessionTimeout();
    
    // Only start timeout if "remember me" is not checked
    if (!this.rememberMe) {
      this.sessionTimeout = setTimeout(() => {
        this.logout();
        console.log('Session timed out after 1 hour of inactivity');
      }, this.SESSION_TIMEOUT);
    }
  }

  // Clear session timeout
  private clearSessionTimeout() {
    if (this.sessionTimeout) {
      clearTimeout(this.sessionTimeout);
      this.sessionTimeout = null;
    }
  }

  // Reset session timeout on user activity
  resetSessionTimeout() {
    // Only reset timeout if "remember me" is not checked
    if (this.isAuthenticated && !this.rememberMe) {
      this.startSessionTimeout();
    }
  }
}