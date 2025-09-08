export interface FormField {
  id: string;
  name: string;
  label: string;
  type: 'text' | 'email' | 'number' | 'textarea' | 'date' | 'select' | 'camera';
  required: boolean;
  placeholder?: string;
  options?: string[]; // For select fields
}

export interface FormData {
  [key: string]: any;
}

export interface LegalService {
  id: string;
  name: string;
  description: string;
  formFields: FormField[];
  category: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}