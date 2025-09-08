import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { LegalServiceService } from '../services/legal-service.service';
import { FormSubmissionService } from '../services/form-submission.service';
import { ApiService } from '../services/api.service';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-admin-dashboard',
  templateUrl: './admin-dashboard.component.html',
  styleUrls: ['./admin-dashboard.component.scss'],
  standalone: true,
  imports: [CommonModule, IonicModule]
})
export class AdminDashboardComponent implements OnInit {
  totalServices: number = 0;
  totalSubmissions: number = 0;
  totalFiles: number = 0;
  currentUser: any;


  constructor(
    private router: Router,
    private legalServiceService: LegalServiceService,
    private formSubmissionService: FormSubmissionService,
    private apiService: ApiService,
    private authService: AuthService,
  ) { }

  ngOnInit() {
    this.currentUser = this.authService.getCurrentUser();
    this.loadDashboardData();
  }

  loadDashboardData() {
    // Get total services
    this.totalServices = this.legalServiceService.getAllServices().length;
    
    // Get total submissions from local storage
    this.totalSubmissions = this.formSubmissionService.getAllSubmissions().length;

    // Get total submissions from backend
    this.apiService.getFormSubmissions().subscribe({
      next: (response) => {
        if (response.success && response.data) {
          // Convert backend data to our FormSubmission interface
          this.totalSubmissions = response.data.data.map((submission: any) => ({
            id: submission.id || this.formSubmissionService.generateId(),
            serviceId: submission.service_id,
            serviceName: submission.service_name,
            formData: submission.form_data,
            userId: submission.user_id,
            userName: submission.user_name,
            status: submission.status,
            submittedAt: new Date(submission.created_at),
            updatedAt: new Date(submission.updated_at),
            notes: submission.notes
          })).length;
        }
      },
      error: (error) => {
        console.error('Error fetching submissions from backend:', error);
      }
    });
    
    // Get total files
    this.apiService.getFiles().subscribe({
      next: (response: any) => {
        if (response.success) {
          this.totalFiles = response.data.total;
        }
      },
      error: (error: any) => {
        console.error('Error loading files:', error);
      }
    });
  }

  navigateToServices() {
    this.router.navigate(['/admin-services']);
  }

  navigateToSubmissions() {
    this.router.navigate(['/admin-submissions']);
  }

  navigateToFiles() {
    this.router.navigate(['/admin-files']);
  }
}