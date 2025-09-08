import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { LegalService, FormData } from '../services/legal-service.model';
import { FormSubmissionService } from '../services/form-submission.service';
import { ApiService } from '../services/api.service';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-form-preview',
  templateUrl: './form-preview.component.html',
  styleUrls: ['./form-preview.component.scss'],
  standalone: true,
  imports: [CommonModule, IonicModule]
})
export class FormPreviewComponent implements OnInit {
  formData: FormData = {};
  service: LegalService | undefined;
  isLoadingExport = false;
  isLoadingSubmit = false;

  constructor(
    private router: Router,
    private formSubmissionService: FormSubmissionService,
    private apiService: ApiService,
    private authService: AuthService
  ) { }

  ngOnInit() {
    const navigation = this.router.getCurrentNavigation();
    if (navigation?.extras?.state) {
      this.formData = navigation.extras.state['formData'];
      this.service = navigation.extras.state['service'];
    }
    
    console.log(this.formData);
    // Fallback to history state if getCurrentNavigation() doesn't work
    if (!this.formData || Object.keys(this.formData).length === 0) {
      // @ts-ignore
      if (window.history.state && window.history.state.formData) {
        // @ts-ignore
        this.formData = window.history.state.formData;
        // @ts-ignore
        this.service = window.history.state.service;
      }
    }
  }

  exportAsSVG() {
    this.isLoadingExport = true;

    // Add a small delay to make the loading state visible
    setTimeout(() => {
      // Create SVG content that matches the form design - <text x="400" y="60" font-size="24" text-anchor="middle" font-family="Arial, sans-serif" fill="#212529">Legal Service Form</text>
      let svgContent = `
        <svg xmlns="http://www.w3.org/2000/svg" width="800" height="600">
          <rect width="100%" height="100%" fill="#f8f9fa"/>
          <rect x="50" y="30" width="700" height="540" rx="10" fill="white" stroke="#dee2e6" stroke-width="1"/>

          <text x="400" y="90" font-size="20" text-anchor="middle" font-family="Arial, sans-serif" fill="#495057" font-weight="bold">${this.service?.name}</text>
          <text x="400" y="110" font-size="14" text-anchor="middle" font-family="Arial, sans-serif" fill="#6c757d">${this.service?.description}</text>
      `;

      let yPosition = 150;
      const fieldHeight = 60;
      const fieldSpacing = 10;

      // Add form fields with better styling
      for (const field of this.service?.formFields || []) {
        const value = this.formData[field.name] || '';

        // Field container
        svgContent += `<rect x="70" y="${yPosition}" width="660" height="${fieldHeight}" fill="#f8f9fa" stroke="#dee2e6" stroke-width="1" rx="5"/>`;

        // Field label
        svgContent += `<text x="90" y="${yPosition + 20}" font-size="14" font-family="Arial, sans-serif" fill="#495057" font-weight="bold">${field.label}</text>`;

        // Field value
        svgContent += `<text x="90" y="${yPosition + 40}" font-size="12" font-family="Arial, sans-serif" fill="#6c757d">${value}</text>`;

        yPosition += fieldHeight + fieldSpacing;
      }

      // Add action buttons at the bottom
      // const buttonY = 500;
      // svgContent += `<rect x="100" y="${buttonY}" width="200" height="40" rx="5" fill="#0d6efd"/>
      //   <text x="200" y="${buttonY + 25}" font-size="14" text-anchor="middle" font-family="Arial, sans-serif" fill="white">Export as SVG</text>`;

      // svgContent += `<rect x="320" y="${buttonY}" width="160" height="40" rx="5" fill="#28a745"/>
      //   <text x="400" y="${buttonY + 25}" font-size="14" text-anchor="middle" font-family="Arial, sans-serif" fill="white">Submit Form</text>`;

      // svgContent += `<rect x="500" y="${buttonY}" width="160" height="40" rx="5" fill="white" stroke="#6c757d" stroke-width="1"/>
      //   <text x="580" y="${buttonY + 25}" font-size="14" text-anchor="middle" font-family="Arial, sans-serif" fill="#6c757d">Edit Form</text>`;

      svgContent += `
        </svg>
      `;

      // Create blob and download
      const blob = new Blob([svgContent], { type: 'image/svg+xml' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${this.service?.name.replace(/\s+/g, '_')}_form.svg`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      this.isLoadingExport = false;
    }, 500); // 500ms delay to show loading state
  }

  onSubmit() {
    this.isLoadingSubmit = true;
    console.log('Form submitted:', this.formData,this.service);

    // Get current user
    const currentUser = this.authService.getCurrentUser();
    if (currentUser && this.service) {
      // Submit form to local service
      this.formSubmissionService.submitForm(
        this.service.id,
        this.service.name,
        this.formData,
        currentUser.id.toString(),
        currentUser.name
      );
      
      // Submit form to Laravel backend
      const submissionData = {
        service_id: this.service.id,
        service_name: this.service.name,
        form_data: this.formData,
        user_id: currentUser.id.toString(), // Use user ID instead of email
        user_name: currentUser.name
      };
      
      this.apiService.submitForm(submissionData).subscribe({
        next: (response) => {
          this.isLoadingSubmit = false;
          console.log('Form submitted to backend:', response);
          alert('Form submitted successfully!');
          this.router.navigate(['/services']);
        },
        error: (error) => {
          this.isLoadingSubmit = false;
          console.error('Error submitting form to backend:', error);
          alert('Form submitted locally but there was an error submitting to the backend.');
          this.router.navigate(['/services']);
        }
      });
    } else {
      this.isLoadingSubmit = false;
      alert('Error: User not authenticated or service not found.');
      this.router.navigate(['/services']);
    }
  }

  onEdit() {
    // Navigate back to the form with current data for editing
    if (this.service) {
      this.router.navigate(['/service-form', this.service.id], {
        state: {
          formData: this.formData,
          service: this.service
        }
      });
    } else {
      this.router.navigate(['/services']);
    }
  }

  onCancel() {
    this.router.navigate(['/services']);
  }
}
