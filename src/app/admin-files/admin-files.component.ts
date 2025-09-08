import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../services/api.service';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-admin-files',
  templateUrl: './admin-files.component.html',
  styleUrls: ['./admin-files.component.scss'],
  standalone: true,
  imports: [CommonModule, IonicModule, FormsModule]
})
export class AdminFilesComponent implements OnInit {
  files: any[] = [];
  filteredFiles: any[] = [];
  searchTerm: string = '';
  statusFilter: string = '';
  uploadNotes: string = '';
  isUploading: boolean = false;
  uploadMessage: string = '';
  currentPage: number = 1;
  totalPages: number = 1;
  itemsPerPage: number = 10;

  constructor(
    private router: Router,
    private apiService: ApiService,
    private authService: AuthService
  ) { }

  ngOnInit() {
    this.loadFiles();
  }

  loadFiles() {
    this.apiService.getFiles().subscribe({
      next: (response: any) => {
        if (response.success) {
          this.files = response.data.data;
          this.totalPages = response.data.last_page;
          this.filterFiles();
        }
      },
      error: (error: any) => {
        console.error('Error loading files:', error);
      }
    });
  }

  searchFiles() {
    this.filterFiles();
  }

  filterFiles() {
    this.filteredFiles = this.files.filter(file => {
      const matchesSearch = file.original_name.toLowerCase().includes(this.searchTerm.toLowerCase());
      const matchesStatus = this.statusFilter ? file.status === this.statusFilter : true;
      return matchesSearch && matchesStatus;
    });
  }

  onFileSelected(event: any) {
    const files: FileList = event.target.files;
    if (files.length > 0) {
      this.isUploading = true;
      this.uploadMessage = 'Uploading...';
      
      const file: File = files[0];
      
      this.apiService.uploadFile(file, this.uploadNotes).subscribe({
        next: (response: any) => {
          this.isUploading = false;
          if (response.success) {
            this.uploadMessage = 'File uploaded successfully!';
            console.log('File uploaded:', response.data);
            // Reload files list
            this.loadFiles();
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

  editFile(file: any) {
    // For now, we'll just show a prompt to edit the file status and notes
    // In a real application, you might open a modal to edit the file
    const newStatus = prompt('Enter new status (active/inactive/deleted):', file.status);
    const newNotes = prompt('Enter new notes:', file.notes);
    
    if (newStatus !== null || newNotes !== null) {
      const updateData: any = {};
      if (newStatus !== null) updateData.status = newStatus;
      if (newNotes !== null) updateData.notes = newNotes;
      
      this.apiService.updateFile(file.id, updateData).subscribe({
        next: (response: any) => {
          if (response.success) {
            console.log('File updated:', response.data);
            // Reload files list
            this.loadFiles();
          } else {
            console.error('Update failed:', response.message);
          }
        },
        error: (error: any) => {
          console.error('Update error:', error);
        }
      });
    }
  }

  deleteFile(file: any) {
    if (confirm(`Are you sure you want to delete ${file.original_name}?`)) {
      this.apiService.deleteFile(file.id).subscribe({
        next: (response: any) => {
          if (response.success) {
            console.log('File deleted:', file.original_name);
            // Reload files list
            this.loadFiles();
          } else {
            console.error('Delete failed:', response.message);
          }
        },
        error: (error: any) => {
          console.error('Delete error:', error);
        }
      });
    }
  }

  downloadFile(file: any) {
    this.apiService.downloadFile(file.id).subscribe({
      next: (blob: Blob) => {
        // Create a link element and trigger download
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = file.original_name;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
      },
      error: (error: any) => {
        console.error('Download error:', error);
        alert('Download failed. Please try again.');
      }
    });
  }

  loadPreviousPage() {
    if (this.currentPage > 1) {
      this.currentPage--;
      // In a real application, you would load the previous page from the API
      // For now, we'll just filter the existing files
      this.filterFiles();
    }
  }

  loadNextPage() {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
      // In a real application, you would load the next page from the API
      // For now, we'll just filter the existing files
      this.filterFiles();
    }
  }

  formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }
}