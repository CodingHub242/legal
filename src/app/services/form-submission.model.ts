export interface FormSubmission {
  id: string;
  serviceId: string;
  serviceName: string;
  formData: any;
  userId: string;
  userName: string;
  status: 'submitted' | 'in_review' | 'approved' | 'rejected' | 'completed';
  submittedAt: Date;
  updatedAt: Date;
  notes?: string;
}