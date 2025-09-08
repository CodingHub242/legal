import { Component, CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA } from '@angular/core';
import { Router } from '@angular/router';
import { IonicModule } from '@ionic/angular';
import { AuthService } from '../services/auth.service';
import { CommonModule } from '@angular/common';

@Component({
  schemas: [CUSTOM_ELEMENTS_SCHEMA,NO_ERRORS_SCHEMA],
  selector: 'app-landing',
  templateUrl: 'landing.component.html',
  styleUrls: ['landing.component.scss'],
  standalone: true,
  imports: [IonicModule,CommonModule]
})
export class LandingComponent {
currentUser: any = null;
  features: any[] = [
    {
      icon: 'document-text-outline',
      title: 'Legal Document Services',
      description: 'Get help with contracts, agreements, and legal documents'
    },
    {
      icon: 'people-outline',
      title: 'Expert Legal Advice',
      description: 'Connect with qualified legal professionals'
    },
    {
      icon: 'shield-checkmark-outline',
      title: 'Secure & Confidential',
      description: 'Your information is protected with bank-level security'
    }
  ];

  testimonials = [
    {
      name: 'Kwame Asante',
      role: 'Business Owner',
      text: 'This service helped me with my business registration quickly and professionally.'
    },
    {
      name: 'Adwoa Mensah',
      role: 'Property Owner',
      text: 'The legal advice I received was invaluable for my property transaction.'
    }
  ];

  constructor(private router: Router,private authService: AuthService) {}

  navigateToServices() {
    this.currentUser = this.authService.getCurrentUser();

    if (!this.currentUser) {
      this.router.navigate(['/login']);
      return;
    }
    else{
      this.router.navigate(['/services']);
    }
   
  }

  navigateToLogin() {
    this.router.navigate(['/login']);
  }

  navigateToRegister() {
    this.router.navigate(['/register']);
  }
}