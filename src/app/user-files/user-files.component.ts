import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../services/api.service';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-user-files',
  templateUrl: './user-files.component.html',
  styleUrls: ['./user-files.component.scss'],
  standalone: true,
  imports: [CommonModule, IonicModule, FormsModule]
})
export class UserFilesComponent implements OnInit {
  files: any[] = [];
  filteredFiles: any[] = [];
  searchTerm: string = '';
  statusFilter: string = '';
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

  downloadFile(file: any) {
    if (file.status !== 'active') {
      alert('This file is not available for download.');
      return;
    }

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