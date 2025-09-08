import { Injectable } from '@angular/core';
import { LegalService, FormField } from './legal-service.model';

@Injectable({
  providedIn: 'root'
})
export class LegalServiceService {
  private services: LegalService[] = [
    {
      id: '1',
      name: 'Profit Sharing',
      description: 'File for profit sharing agreement',
      formFields: [
        {
          id: 'fullName',
          name: 'fullName',
          label: 'Full Name',
          type: 'text',
          required: true,
          placeholder: 'Enter your full name'
        },
        {
          id: 'email',
          name: 'email',
          label: 'Email Address',
          type: 'email',
          required: true,
          placeholder: 'Enter your email address'
        },
        {
          id: 'companyName',
          name: 'companyName',
          label: 'Company Name',
          type: 'text',
          required: true,
          placeholder: 'Enter company name'
        },
        {
          id: 'percentage',
          name: 'percentage',
          label: 'Profit Sharing Percentage',
          type: 'number',
          required: true,
          placeholder: 'Enter percentage'
        }
      ],
      category: 'Business',
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date()
    },
    {
      id: '2',
      name: 'Change of Name',
      description: 'Request for name change',
      formFields: [
        {
          id: 'currentName',
          name: 'currentName',
          label: 'Current Name',
          type: 'text',
          required: true,
          placeholder: 'Enter your current name'
        },
        {
          id: 'newName',
          name: 'newName',
          label: 'New Name',
          type: 'text',
          required: true,
          placeholder: 'Enter your new name'
        },
        {
          id: 'reason',
          name: 'reason',
          label: 'Reason for Change',
          type: 'textarea',
          required: true,
          placeholder: 'Explain the reason for name change'
        }
      ],
      category: 'Personal',
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date()
    },
    {
      id: '3',
      name: 'Notary Public',
      description: 'Notary public services',
      formFields: [
        {
          id: 'documentType',
          name: 'documentType',
          label: 'Document Type',
          type: 'select',
          required: true,
          options: ['Affidavit', 'Power of Attorney', 'Contract', 'Other'],
          placeholder: 'Select document type'
        },
        {
          id: 'signers',
          name: 'signers',
          label: 'Number of Signers',
          type: 'number',
          required: true,
          placeholder: 'Enter number of signers'
        },
        {
          id: 'date',
          name: 'date',
          label: 'Date of Notarization',
          type: 'date',
          required: true
        },
        // Ghana Card Verification Fields
        {
          id: 'ghanaCardNumber',
          name: 'ghanaCardNumber',
          label: 'Ghana Card Number',
          type: 'text',
          required: true,
          placeholder: 'Enter Ghana Card number'
        },
        {
          id: 'selfie',
          name: 'selfie',
          label: 'Selfie',
          type: 'camera',
          required: true,
          placeholder: 'Take a selfie'
        },
        {
          id: 'frontGhanaCard',
          name: 'frontGhanaCard',
          label: 'Front of Ghana Card',
          type: 'camera',
          required: true,
          placeholder: 'Take photo of front of Ghana Card'
        },
        {
          id: 'backGhanaCard',
          name: 'backGhanaCard',
          label: 'Back of Ghana Card',
          type: 'camera',
          required: true,
          placeholder: 'Take photo of back of Ghana Card'
        }
      ],
      category: 'Legal',
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date()
    },
    {
      id: '4',
      name: 'Change of Ownership',
      description: 'Request for change of ownership',
      formFields: [
        {
          id: 'currentOwner',
          name: 'currentOwner',
          label: 'Current Owner',
          type: 'text',
          required: true,
          placeholder: 'Enter current owner name'
        },
        {
          id: 'newOwner',
          name: 'newOwner',
          label: 'New Owner',
          type: 'text',
          required: true,
          placeholder: 'Enter new owner name'
        },
        {
          id: 'transferDate',
          name: 'transferDate',
          label: 'Transfer Date',
          type: 'date',
          required: true
        },
        {
          id: 'witnesses',
          name: 'witnesses',
          label: 'Number of Witnesses',
          type: 'number',
          required: false,
          placeholder: 'Enter number of witnesses'
        }
      ],
      category: 'Business',
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date()
    }
  ];

  constructor() { }

  getAllServices(): LegalService[] {
    return this.services;
  }

  getServiceById(id: string): LegalService | undefined {
    return this.services.find(service => service.id === id);
  }

  getActiveServices(): LegalService[] {
    return this.services.filter(service => service.isActive);
  }

  addService(service: LegalService): void {
    this.services.push(service);
  }

  updateService(service: LegalService): void {
    const index = this.services.findIndex(s => s.id === service.id);
    if (index !== -1) {
      this.services[index] = { ...service, updatedAt: new Date() };
    }
  }

  deleteService(id: string): void {
    this.services = this.services.filter(service => service.id !== id);
  }
}