import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { IonicModule } from '@ionic/angular';

@Component({
  selector: 'app-splash',
  templateUrl: 'splash.component.html',
  styleUrls: ['splash.component.scss'],
  standalone: true,
  imports: [IonicModule]
})
export class SplashComponent implements OnInit {

  constructor(private router: Router) {}

  ngOnInit() {
    // Simulate app loading time
    setTimeout(() => {
      this.router.navigate(['/landing']);
    }, 3000);
  }
}