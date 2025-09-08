import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { Router } from '@angular/router';
import { FormSubmission } from '../services/form-submission.model';
import { FormSubmissionService } from '../services/form-submission.service';
import { ApiService } from '../services/api.service';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-profile',
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.scss'],
  standalone: true,
  imports: [CommonModule, IonicModule]
})
export class ProfileComponent implements OnInit {
  userSubmissions: FormSubmission[] = [];
  currentUser: any;
  initialLoadComplete: boolean = false;

  constructor(
    private formSubmissionService: FormSubmissionService,
    private apiService: ApiService,
    private authService: AuthService,
    private router: Router
  ) { }

  ngOnInit() {
    this.currentUser = this.authService.getCurrentUser();
    if (this.currentUser) {
      this.loadUserSubmissions();
    }
  }

  loadUserSubmissions() {
    // First load from local storage for immediate display
    if (this.currentUser) {
      this.userSubmissions = this.formSubmissionService.getSubmissionsByUserId(this.currentUser.id.toString());
    }
    
    // Then fetch from backend for latest data
    this.apiService.getMyFormSubmissions().subscribe({
      next: (response) => {
        if (response.success && response.data) {
          // Convert backend data to our FormSubmission interface
          this.userSubmissions = response.data.data.map((submission: any) => ({
            id: submission.id || this.generateId(),
            serviceId: submission.service_id,
            serviceName: submission.service_name,
            formData: submission.form_data,
            userId: submission.user_id,
            userName: submission.user_name,
            status: submission.status,
            submittedAt: new Date(submission.created_at),
            updatedAt: new Date(submission.updated_at),
            notes: submission.notes
          }));
        }
        this.initialLoadComplete = true;
      },
      error: (error) => {
        console.error('Error fetching submissions from backend:', error);
        this.initialLoadComplete = true;
      }
    });
  }

  getStatusColor(status: string): string {
    switch (status) {
      case 'submitted':
        return 'primary';
      case 'in_review':
        return 'warning';
      case 'approved':
        return 'success';
      case 'rejected':
        return 'danger';
      case 'completed':
        return 'success';
      default:
        return 'medium';
    }
  }

  getStatusText(status: string): string {
    switch (status) {
      case 'submitted':
        return 'Submitted';
      case 'in_review':
        return 'In Review';
      case 'approved':
        return 'Approved';
      case 'rejected':
        return 'Rejected';
      case 'completed':
        return 'Completed';
      default:
        return status;
    }
  }

  getPendingCount(): number {
    return this.userSubmissions.filter(sub =>
      sub.status === 'submitted' || sub.status === 'in_review'
    ).length;
  }

  getCompletedCount(): number {
    return this.userSubmissions.filter(sub =>
      sub.status === 'approved' || sub.status === 'completed'
    ).length;
  }

  getFormDataFields(formData: any): { key: string, value: string }[] {
    if (!formData) return [];
    return Object.keys(formData).map(key => ({
      key: key.charAt(0).toUpperCase() + key.slice(1).replace(/([A-Z])/g, ' $1').trim(),
      value: formData[key]
    }));
  }

  navigateToServices() {
    this.router.navigate(['/services']);
  }

  onLogout() {
    this.authService.logout();
    this.router.navigate(['/login']);
  }

  // Generate a unique ID
  private generateId(): string {
    return Date.now().toString(36) + Math.random().toString(36).substr(2, 5);
  }
}
