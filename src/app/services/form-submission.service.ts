import { Injectable } from '@angular/core';
import { FormSubmission } from './form-submission.model';

@Injectable({
  providedIn: 'root'
})
export class FormSubmissionService {
  private submissions: FormSubmission[] = [];
  private localStorageKey = 'form_submissions';

  constructor() {
    // Load submissions from localStorage if available
    this.loadSubmissions();
  }

  // Load submissions from localStorage
  private loadSubmissions() {
    try {
      const storedSubmissions = localStorage.getItem(this.localStorageKey);
      if (storedSubmissions) {
        const parsedSubmissions = JSON.parse(storedSubmissions);
        // Convert date strings back to Date objects
        this.submissions = parsedSubmissions.map((submission: any) => ({
          ...submission,
          submittedAt: new Date(submission.submittedAt),
          updatedAt: new Date(submission.updatedAt)
        }));
      }
    } catch (error) {
      console.error('Error loading submissions from localStorage:', error);
      this.submissions = [];
    }
  }

  // Save submissions to localStorage
  private saveSubmissions() {
    try {
      localStorage.setItem(this.localStorageKey, JSON.stringify(this.submissions));
    } catch (error) {
      console.error('Error saving submissions to localStorage:', error);
    }
  }

  // Submit a new form
  submitForm(serviceId: string, serviceName: string, formData: any, userId: string, userName: string): FormSubmission {
    const newSubmission: FormSubmission = {
      id: this.generateId(),
      serviceId,
      serviceName,
      formData,
      userId,
      userName,
      status: 'submitted',
      submittedAt: new Date(),
      updatedAt: new Date()
    };

    this.submissions.push(newSubmission);
    this.saveSubmissions();
    return newSubmission;
  }

  // Get all submissions
  getAllSubmissions(): FormSubmission[] {
    return this.submissions;
  }

  // Get submissions by user ID
  getSubmissionsByUserId(userId: string): FormSubmission[] {
    return this.submissions.filter(submission => submission.userId === userId);
  }

  // Get submission by ID
  getSubmissionById(id: string): FormSubmission | undefined {
    return this.submissions.find(submission => submission.id === id);
  }

  // Update submission status (for admin)
  updateSubmissionStatus(id: string, status: FormSubmission['status'], notes?: string): boolean {
    const submission = this.submissions.find(sub => sub.id === id);
    if (submission) {
      submission.status = status;
      submission.updatedAt = new Date();
      if (notes) {
        submission.notes = notes;
      }
      this.saveSubmissions();
      return true;
    }
    return false;
  }

  // Update submission notes (for admin)
  updateSubmissionNotes(id: string, notes: string): boolean {
    const submission = this.submissions.find(sub => sub.id === id);
    if (submission) {
      submission.notes = notes;
      submission.updatedAt = new Date();
      this.saveSubmissions();
      return true;
    }
    return false;
  }

  // Generate a unique ID
  public generateId(): string {
    return Date.now().toString(36) + Math.random().toString(36).substr(2, 5);
  }
}