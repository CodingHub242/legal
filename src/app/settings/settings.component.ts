import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../services/api.service';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-settings',
  templateUrl: './settings.component.html',
  styleUrls: ['./settings.component.scss'],
  standalone: true,
  imports: [CommonModule, IonicModule, FormsModule]
})
export class SettingsComponent {
  // Settings properties
  profilePicture: string | null = null;
  selectedTheme: string = 'light';
  appVersion: string = '1.0.0';
  
  // Document upload
  uploadedDocuments: File[] = [];
  uploadNotes: string = '';
  isUploading: boolean = false;
  uploadMessage: string = '';

  currentUser: any;
  

  constructor(
    public router: Router,
    private apiService: ApiService,
    private authService: AuthService
  ) {}

  ngOnInit() {
     const obscureEmail = (email:any) => {
          const [name, domain] = email.split('@');
          return `${name[0]}${new Array(name.length - 5).join('*')}@${domain}`;
        };
        this.currentUser = this.authService.getCurrentUser();
        this.currentUser.email = obscureEmail(this.currentUser.email);
  }

  // Upload documents for review by admin
  onFileSelected(event: any) {
    const files: FileList = event.target.files;
    if (files.length > 0) {
      this.isUploading = true;
      this.uploadMessage = 'Uploading...';
      
      // For simplicity, we'll upload the first file selected
      const file: File = files[0];
      
      this.apiService.uploadFile(file, this.uploadNotes).subscribe({
        next: (response: any) => {
          this.isUploading = false;
          if (response.success) {
            this.uploadMessage = 'File uploaded successfully!';
            console.log('File uploaded:', response.data);
            // Clear the notes after successful upload
            this.uploadNotes = '';
          } else {
            this.uploadMessage = response.message || 'Upload failed';
          }
        },
        error: (error: any) => {
          this.isUploading = false;
          console.error('Upload error:', error);
          this.uploadMessage = error.error?.message || 'Upload failed. Please try again.';
        }
      });
    }
  }

  // Change profile picture
  onProfilePictureSelected(event: any) {
    const file: File = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e: any) => {
        this.profilePicture = e.target.result;
      };
      reader.readAsDataURL(file);
    }
  }

  // Change app theme
  changeTheme(theme: string) {
    this.selectedTheme = theme;
    document.body.classList.remove('light', 'dark');
    document.body.classList.add(theme);
    console.log('Theme changed to:', theme);
  }

  // View app version
  viewVersion() {
    alert(`App Version: ${this.appVersion}`);
  }

  // Logout
  logout() {
    if (confirm('Are you sure you want to logout?')) {
      // Logout from backend
      this.apiService.logout().subscribe({
        next: (response: any) => {
          console.log('Logout response:', response);
        },
        error: (error: any) => {
          console.error('Logout error:', error);
        }
      });
      
      // Clear local session
      this.authService.logout();
      console.log('User logged out');
      this.router.navigate(['/home']);
    }
  }

  // View FAQs
  viewFAQs() {
    alert('FAQs would be displayed here in a real application.');
  }
}
