import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { LegalService } from '../services/legal-service.model';
import { LegalServiceService } from '../services/legal-service.service';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-services-list',
  templateUrl: './services-list.component.html',
  styleUrls: ['./services-list.component.scss'],
  standalone: true,
  imports: [CommonModule, IonicModule]
})
export class ServicesListComponent implements OnInit, OnDestroy {
  services: LegalService[] = [];
  slideIndex = 0;
  private slideInterval: any;
  currentUser:any;

  constructor(
    private legalServiceService: LegalServiceService,
    private authService: AuthService,
    public router: Router
  ) { }

  ngOnInit() {
    this.currentUser = this.authService.getCurrentUser();

    if (!this.currentUser) {
      this.router.navigate(['/login']);
      return;
    }
    this.loadServices();
    this.startSlideShow();
  }

  ngOnDestroy() {
    this.stopSlideShow();
  }

  loadServices() {
    this.services = this.legalServiceService.getActiveServices();
  }

  navigateToService(id: string) {
    this.router.navigate(['/service-form', id]);
  }

  navigateToAdminServices() {
    this.router.navigate(['/admin-services']);
  }

  navigateToSettings() {
    this.router.navigate(['/settings']);
  }

  navigateToUserFiles() {
    this.router.navigate(['/user-files']);
  }

  isAdmin(): boolean {
    return this.authService.isAdmin();
  }

  scrollToServices() {
    const servicesSection = document.querySelector('.services-section');
    if (servicesSection) {
      servicesSection.scrollIntoView({ behavior: 'smooth' });
    }
  }

  startSlideShow() {
    this.stopSlideShow(); // Clear any existing interval
    this.slideInterval = setInterval(() => {
      this.showSlides();
    }, 5000); // Change slide every 5 seconds
  }

  stopSlideShow() {
    if (this.slideInterval) {
      clearInterval(this.slideInterval);
    }
  }

  showSlides() {
    const slides = document.getElementsByClassName("slide") as HTMLCollectionOf<HTMLElement>;
    const dots = document.getElementsByClassName("dot") as HTMLCollectionOf<HTMLElement>;
    
    // Reset all slides
    for (let i = 0; i < slides.length; i++) {
      slides[i].style.display = "none";
    }
    
    // Remove active class from dots
    for (let i = 0; i < dots.length; i++) {
      dots[i].className = dots[i].className.replace(" active", "");
    }
    
    // Increment slide index
    this.slideIndex++;
    if (this.slideIndex > slides.length) {
      this.slideIndex = 1;
    }
    
    // Show current slide and mark dot as active
    if (slides[this.slideIndex - 1]) {
      slides[this.slideIndex - 1].style.display = "flex";
      slides[this.slideIndex - 1].className += " active";
    }
    
    if (dots[this.slideIndex - 1]) {
      dots[this.slideIndex - 1].className += " active";
    }
  }

  currentSlide(n: number) {
    this.slideIndex = n;
    const slides = document.getElementsByClassName("slide") as HTMLCollectionOf<HTMLElement>;
    const dots = document.getElementsByClassName("dot") as HTMLCollectionOf<HTMLElement>;
    
    // Hide all slides
    for (let i = 0; i < slides.length; i++) {
      slides[i].style.display = "none";
    }
    
    // Remove active class from dots
    for (let i = 0; i < dots.length; i++) {
      dots[i].className = dots[i].className.replace(" active", "");
    }
    
    // Show current slide and mark dot as active
    if (slides[this.slideIndex - 1]) {
      slides[this.slideIndex - 1].style.display = "flex";
      slides[this.slideIndex - 1].className += " active";
    }
    
    if (dots[this.slideIndex - 1]) {
      dots[this.slideIndex - 1].className += " active";
    }
    
    // Restart the slideshow
    this.startSlideShow();
  }
}
