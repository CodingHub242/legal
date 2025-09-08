import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, retry } from 'rxjs/operators';
import { FormSubmission } from './form-submission.model';
import { AuthService } from './auth.service';

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  current_page: number;
  first_page_url: string;
  from: number;
  last_page: number;
  last_page_url: string;
  next_page_url: string | null;
  path: string;
  per_page: number;
  prev_page_url: string | null;
  to: number;
  total: number;
}

export interface AuthResponse {
  success: boolean;
  data?: {
    user: any;
    token: string;
  };
  message?: string;
}

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  private apiUrl = 'https://legalista.codepps.online/api'; // Laravel API URL

  constructor(
    private http: HttpClient,
    private authService: AuthService
  ) { }

  // Helper method to create headers without authentication
  private createHeaders(includeAuth: boolean = false): HttpHeaders {
    let headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Accept': 'application/json'
    });

    if (includeAuth) {
      const token = this.authService.getToken();
      if (token) {
        headers = headers.set('Authorization', `Bearer ${token}`);
      }
    }

    return headers;
  }

  // Helper method for file upload headers
  private createFileUploadHeaders(): HttpHeaders {
    let headers = new HttpHeaders({
      'Accept': 'application/json'
    });

    const token = this.authService.getToken();
    if (token) {
      headers = headers.set('Authorization', `Bearer ${token}`);
    }

    return headers;
  }

  // Authentication endpoints
  register(data: any): Observable<AuthResponse> {
    const headers = this.createHeaders(false); // No auth needed for registration
    return this.http.post<AuthResponse>(`${this.apiUrl}/register`, data, { headers })
      .pipe(
        catchError(this.handleError)
      );
  }

  verifyOtp(data: any): Observable<AuthResponse> {
    const headers = this.createHeaders(false); // No auth needed for OTP verification
    return this.http.post<AuthResponse>(`${this.apiUrl}/verify-otp`, data, { headers })
      .pipe(
        catchError(this.handleError)
      );
  }

  resendOtp(data: any): Observable<ApiResponse<any>> {
    const headers = this.createHeaders(false); // No auth needed for OTP resend
    return this.http.post<ApiResponse<any>>(`${this.apiUrl}/resend-otp`, data, { headers })
      .pipe(
        catchError(this.handleError)
      );
  }

  login(data: any): Observable<AuthResponse> {
    const headers = this.createHeaders(false); // No auth needed for login
    return this.http.post<AuthResponse>(`${this.apiUrl}/login`, data, { headers })
      .pipe(
        catchError(this.handleError)
      );
  }

  logout(): Observable<ApiResponse<any>> {
    const headers = this.createHeaders(true); // Auth needed for logout
    return this.http.post<ApiResponse<any>>(`${this.apiUrl}/logout`, {}, { headers })
      .pipe(
        catchError(this.handleError)
      );
  }

  // Form submission endpoints
  getFormSubmissions(params?: any): Observable<ApiResponse<PaginatedResponse<FormSubmission>>> {
    const headers = this.createHeaders(true); // Auth needed for form submissions
    const options = params ? { headers, params } : { headers };
    return this.http.get<ApiResponse<PaginatedResponse<FormSubmission>>>(`${this.apiUrl}/form-submissions`, options)
      .pipe(
        retry(1),
        catchError(this.handleError)
      );
  }

  getMyFormSubmissions(): Observable<ApiResponse<PaginatedResponse<FormSubmission>>> {
    const headers = this.createHeaders(true); // Auth needed for user's form submissions
    return this.http.get<ApiResponse<PaginatedResponse<FormSubmission>>>(`${this.apiUrl}/form-submissions/my`, { headers })
      .pipe(
        retry(1),
        catchError(this.handleError)
      );
  }

  getFormSubmission(id: string): Observable<ApiResponse<FormSubmission>> {
    const headers = this.createHeaders(false); // No auth needed for public form submission view
    return this.http.get<ApiResponse<FormSubmission>>(`${this.apiUrl}/form-submissions/${id}`, { headers })
      .pipe(
        retry(1),
        catchError(this.handleError)
      );
  }

  submitForm(data: any): Observable<ApiResponse<FormSubmission>> {
    const headers = this.createHeaders(true); // Auth needed to submit form
    return this.http.post<ApiResponse<FormSubmission>>(`${this.apiUrl}/form-submissions`, data, { headers })
      .pipe(
        catchError(this.handleError)
      );
  }

  updateFormSubmission(id: string, data: any): Observable<ApiResponse<FormSubmission>> {
    const headers = this.createHeaders(true); // Auth needed to update form submission
    return this.http.put<ApiResponse<FormSubmission>>(`${this.apiUrl}/form-submissions/${id}`, data, { headers })
      .pipe(
        catchError(this.handleError)
      );
  }

  deleteFormSubmission(id: string): Observable<ApiResponse<any>> {
    const headers = this.createHeaders(true); // Auth needed to delete form submission
    return this.http.delete<ApiResponse<any>>(`${this.apiUrl}/form-submissions/${id}`, { headers })
      .pipe(
        catchError(this.handleError)
      );
  }

  // File endpoints
  uploadFile(file: File, notes?: string): Observable<ApiResponse<any>> {
    const formData = new FormData();
    formData.append('file', file);
    if (notes) {
      formData.append('notes', notes);
    }

    const headers = this.createFileUploadHeaders();

    return this.http.post<ApiResponse<any>>(`${this.apiUrl}/files`, formData, { headers })
      .pipe(
        catchError(this.handleError)
      );
  }

  getFiles(): Observable<ApiResponse<PaginatedResponse<any>>> {
    const headers = this.createHeaders(true); // Auth needed to get files
    return this.http.get<ApiResponse<PaginatedResponse<any>>>(`${this.apiUrl}/files`, { headers })
      .pipe(
        retry(1),
        catchError(this.handleError)
      );
  }

  updateFile(fileId: string, data: any): Observable<ApiResponse<any>> {
    const headers = this.createHeaders(true); // Auth needed to update file
    return this.http.put<ApiResponse<any>>(`${this.apiUrl}/files/${fileId}`, data, { headers })
      .pipe(
        catchError(this.handleError)
      );
  }

  deleteFile(fileId: string): Observable<ApiResponse<any>> {
    const headers = this.createHeaders(true); // Auth needed to delete file
    return this.http.delete<ApiResponse<any>>(`${this.apiUrl}/files/${fileId}`, { headers })
      .pipe(
        catchError(this.handleError)
      );
  }

  downloadFile(fileId: string): Observable<Blob> {
    const headers = this.createHeaders(true); // Auth needed to download file
    return this.http.get(`${this.apiUrl}/files/${fileId}/download`, {
      headers,
      responseType: 'blob'
    }).pipe(
      catchError(this.handleError)
    );
  }

  // Error handling
  private handleError(error: HttpErrorResponse) {
    let errorMessage = 'An unknown error occurred!';
    if (error.error instanceof ErrorEvent) {
      // Client-side error
      errorMessage = `Error: ${error.error.message}`;
    } else {
      // Server-side error
      errorMessage = `Error Code: ${error.status}\nMessage: ${error.message}`;
      if (error.error && error.error.message) {
        errorMessage = error.error.message;
      }
    }
    console.error(errorMessage);
    return throwError(errorMessage);
  }
}