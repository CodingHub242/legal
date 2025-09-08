import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { FormsModule } from '@angular/forms';
import { LegalService, FormField } from '../services/legal-service.model';
import { LegalServiceService } from '../services/legal-service.service';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-admin-services',
  templateUrl: './admin-services.component.html',
  styleUrls: ['./admin-services.component.scss'],
  standalone: true,
  imports: [CommonModule, IonicModule, FormsModule]
})
export class AdminServicesComponent implements OnInit {
  services: LegalService[] = [];
  newService: LegalService = this.getEmptyService();
  isEditing = false;
  editingServiceId: string | null = null;
  currentUser: any;

  constructor(
    private legalServiceService: LegalServiceService,
    private authService: AuthService,
    private router: Router
  ) { }

  ngOnInit() {
    // Check if user is admin
    if (!this.authService.isAdmin()) {
      // If user is logged in but not admin, redirect to services
      if (this.authService.isLoggedIn()) {
        this.router.navigate(['/services']);
      } else {
        // If no user is logged in, redirect to admin login
        this.router.navigate(['/admin-login']);
      }
      return;
    }
   // this.router.navigate(['/admin-dashboard']);
    this.loadServices();

    this.currentUser = this.authService.getCurrentUser();
  }

  loadServices() {
    this.services = this.legalServiceService.getAllServices();
  }

  getEmptyService(): LegalService {
    return {
      id: this.generateId(),
      name: '',
      description: '',
      formFields: [],
      category: '',
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date()
    };
  }

  generateId(): string {
    return Math.random().toString(36).substr(2, 9);
  }

  addField() {
    this.newService.formFields.push({
      id: this.generateId(),
      name: '',
      label: '',
      type: 'text',
      required: false
    });
  }

  removeField(index: number) {
    this.newService.formFields.splice(index, 1);
  }

  saveService() {
    // Process select options
    this.newService.formFields.forEach(field => {
      if (field.type === 'select' && typeof field.options === 'string') {
        field.options = (field.options as string).split(',').map(option => option.trim());
      }
    });

    if (this.isEditing && this.editingServiceId) {
      // Update existing service
      this.legalServiceService.updateService(this.newService);
    } else {
      // Add new service
      this.legalServiceService.addService(this.newService);
    }
    
    // Reset form
    this.newService = this.getEmptyService();
    this.isEditing = false;
    this.editingServiceId = null;
    
    // Reload services
    this.loadServices();
  }

  editService(service: LegalService) {
    // Convert options array to string for editing
    const serviceToEdit = { ...service };
    serviceToEdit.formFields = serviceToEdit.formFields.map(field => {
      if (field.type === 'select' && Array.isArray(field.options)) {
        return {
          ...field,
          options: field.options.join(', ')
        } as unknown as FormField;
      }
      return field;
    });
    
    this.newService = serviceToEdit;
    this.isEditing = true;
    this.editingServiceId = service.id;
  }

  deleteService(id: string) {
    if (confirm('Are you sure you want to delete this service?')) {
      this.legalServiceService.deleteService(id);
      this.loadServices();
      
      // If we were editing this service, reset the form
      if (this.editingServiceId === id) {
        this.newService = this.getEmptyService();
        this.isEditing = false;
        this.editingServiceId = null;
      }
    }
  }

  cancelEdit() {
    this.newService = this.getEmptyService();
    this.isEditing = false;
    this.editingServiceId = null;
  }
  
  navigateToSubmissions() {
    this.router.navigate(['/admin-submissions']);
  }

  navigateToFiles() {
    this.router.navigate(['/admin-files']);
  }
}