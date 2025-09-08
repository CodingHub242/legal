import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { LegalService, FormField, FormData } from '../services/legal-service.model';
import { LegalServiceService } from '../services/legal-service.service';
import { FormSubmissionService } from '../services/form-submission.service';
import { ApiService } from '../services/api.service';
import { AuthService } from '../services/auth.service';
import { GhanaCardService } from '../services/ghana-card.service';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-service-form',
  templateUrl: './service-form.component.html',
  styleUrls: ['./service-form.component.scss'],
  standalone: true,
  imports: [CommonModule, FormsModule, IonicModule]
})
export class ServiceFormComponent implements OnInit {
  service: LegalService | undefined;
  formData: FormData = {};
  isSubmitted = false;
  isVerifying = false;
  isGhanaCardValid = false;
  isLoadingSubmit = false;
  verificationMessage = '';
  private verificationSubscription: Subscription | null = null;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private legalServiceService: LegalServiceService,
    private formSubmissionService: FormSubmissionService,
    private apiService: ApiService,
    private authService: AuthService,
    private ghanaCardService: GhanaCardService
  ) { }

  ngOnInit() {
    const serviceId = this.route.snapshot.paramMap.get('id');
    if (serviceId) {
      this.service = this.legalServiceService.getServiceById(serviceId);
      if (this.service) {
        // Initialize form data with empty values or with existing data from state
        const navigation = this.router.getCurrentNavigation();
        if (navigation?.extras?.state && navigation.extras.state['formData']) {
          this.formData = navigation.extras.state['formData'];
        } else {
          // Initialize form data with empty values
          this.service.formFields.forEach(field => {
            this.formData[field.name] = '';
          });
        }
      }
    }
  }

  onInputChange(fieldName: string, value: any) {
    this.formData[fieldName] = value;
    console.log('Form data updated:', this.formData);
  }

  async takePicture(fieldName: string) {
    try {
      const image = await Camera.getPhoto({
        quality: 90,
        allowEditing: false,
        resultType: CameraResultType.DataUrl,
        source: CameraSource.Camera
      });

      // Store the image data URL in form data
      this.formData[fieldName] = image.dataUrl;
      console.log('Picture taken for field:', fieldName);
    } catch (error) {
      console.error('Error taking picture:', error);
    }
  }

  async verifyGhanaCard() {
    const ghanaCardNumber = this.formData['ghanaCardNumber'];
    if (!ghanaCardNumber) {
      this.verificationMessage = 'Please enter your Ghana Card number first';
      return;
    }

    // Cancel any ongoing verification
    if (this.verificationSubscription) {
      this.verificationSubscription.unsubscribe();
    }

    // Start verification
    this.isVerifying = true;
    this.verificationMessage = 'Verifying...';
    
    // Use the real Ghana Card service for verification
    this.verificationSubscription = this.ghanaCardService.verifyGhanaCard(ghanaCardNumber).subscribe({
      next: (result) => {
        this.isVerifying = false;
        this.isGhanaCardValid = result.isValid;
        this.verificationMessage = result.message;
        
        if (result.isValid) {
          console.log('Ghana Card verified successfully!');
        } else {
          console.log('Ghana Card verification failed:', result.message);
        }
      },
      error: (error) => {
        this.isVerifying = false;
        this.isGhanaCardValid = false;
        this.verificationMessage = 'Verification service error. Please try again.';
        console.error('Ghana Card verification error:', error);
      }
    });
  }

  onSubmit() {
    this.isLoadingSubmit = true;
    // Check if this is the Notary Public service (ID: 3)
    if (this.service?.id === '3') {
      // For Notary Public service, Ghana Card must be verified
      if (!this.isGhanaCardValid) {
        alert('Please verify your Ghana Card before submitting the form');
        this.isLoadingSubmit = false;
        return;
      }
    }

    this.isSubmitted = true;
    console.log('Form submitted:', this.formData);

    // Get current user
    const currentUser = this.authService.getCurrentUser();
    if (currentUser && this.service) {
      // Submit form to service
      this.formSubmissionService.submitForm(
        this.service.id,
        this.service.name,
        this.formData,
        currentUser.id.toString(), // Use user ID instead of email
        currentUser.name
      );
    }

    // Add a small delay to show loading state before navigating
    setTimeout(() => {
      // Navigate to preview page
      this.router.navigate(['/form-preview'], {
        state: {
          formData: this.formData,
          service: this.service
        }
      });
    }, 800); // 800ms delay to show loading state
  }

  onCancel() {
    // Clean up subscription if it exists
    if (this.verificationSubscription) {
      this.verificationSubscription.unsubscribe();
    }
    this.router.navigate(['/services']);
  }

  ngOnDestroy() {
    // Clean up subscription if it exists
    if (this.verificationSubscription) {
      this.verificationSubscription.unsubscribe();
    }
  }
}