import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { IonicModule } from '@ionic/angular';

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  standalone: true,
  imports: [IonicModule]
})
export class HomePage implements OnInit {

  constructor(private router: Router) {}

  ngOnInit() {
    // Redirect to landing page
    this.router.navigate(['/landing']);
  }

  navigateToServices() {
    this.router.navigate(['/services']);
  }

  navigateToSettings() {
    this.router.navigate(['/settings']);
  }
  
  navigateToLogin() {
    this.router.navigate(['/login']);
  }
}
