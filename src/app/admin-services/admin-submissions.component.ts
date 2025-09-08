import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { FormsModule } from '@angular/forms';
import { FormSubmission } from '../services/form-submission.model';
import { FormSubmissionService } from '../services/form-submission.service';
import { ApiService } from '../services/api.service';

@Component({
  selector: 'app-admin-submissions',
  templateUrl: './admin-submissions.component.html',
  styleUrls: ['./admin-submissions.component.scss'],
  standalone: true,
  imports: [CommonModule, IonicModule, FormsModule]
})
export class AdminSubmissionsComponent implements OnInit {
  submissions: FormSubmission[] = [];
  filteredSubmissions: FormSubmission[] = [];
  searchTerm: string = '';
  statusFilter: string = 'all';
  initialLoadComplete: boolean = false;

  constructor(
    private formSubmissionService: FormSubmissionService,
    private apiService: ApiService
  ) { }

  ngOnInit() {
    this.loadSubmissions();
  }

  loadSubmissions() {
    // First load from local storage for immediate display
    this.submissions = this.formSubmissionService.getAllSubmissions();
    this.applyFilters();
    
    // Then fetch from backend for latest data
    this.apiService.getFormSubmissions().subscribe({
      next: (response) => {
        if (response.success && response.data) {
          // Convert backend data to our FormSubmission interface
          this.submissions = response.data.data.map((submission: any) => ({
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
          this.applyFilters();
        }
        this.initialLoadComplete = true;
      },
      error: (error) => {
        console.error('Error fetching submissions from backend:', error);
        this.initialLoadComplete = true;
      }
    });
  }

  applyFilters() {
    this.filteredSubmissions = this.submissions.filter(submission => {
      const matchesSearch = submission.serviceName.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
                           submission.userName.toLowerCase().includes(this.searchTerm.toLowerCase());
      const matchesStatus = this.statusFilter === 'all' || submission.status === this.statusFilter;
      return matchesSearch && matchesStatus;
    });

    console.log('Filtered submissions:', this.filteredSubmissions);
  }

  updateStatus(submissionId: string, status: FormSubmission['status']) {
    // Update in local storage
    this.formSubmissionService.updateSubmissionStatus(submissionId, status);
    
    // Update in backend
    this.apiService.updateFormSubmission(submissionId, { status }).subscribe({
      next: (response) => {
        console.log('Status updated in backend:', response);
        // Reload submissions to get updated data
        this.loadSubmissions();
      },
      error: (error) => {
        console.error('Error updating status in backend:', error);
        // Even if backend update fails, we still want to reload submissions
        this.loadSubmissions();
      }
    });
  }

  addNote(submissionId: string, notes: string) {
    // Update in local storage
    this.formSubmissionService.updateSubmissionNotes(submissionId, notes);
    
    // Update in backend
    this.apiService.updateFormSubmission(submissionId, { notes }).subscribe({
      next: (response) => {
        console.log('Note added in backend:', response);
        // Reload submissions to get updated data
        this.loadSubmissions();
      },
      error: (error) => {
        console.error('Error adding note in backend:', error);
        // Even if backend update fails, we still want to reload submissions
        this.loadSubmissions();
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

  // Generate a unique ID
  private generateId(): string {
    return Date.now().toString(36) + Math.random().toString(36).substr(2, 5);
  }

  getPendingCount(): number {
    return this.submissions.filter(sub =>
      sub.status === 'submitted' || sub.status === 'in_review'
    ).length;
  }

  getCompletedCount(): number {
    return this.submissions.filter(sub =>
      sub.status === 'approved' || sub.status === 'completed'
    ).length;
  }

  getFormDataKeys(formData: any): string[] {
    if (!formData) return [];
    return Object.keys(formData);
  }

}