import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { UserProfileService } from './user-profile.service';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-user-profile',
  standalone: true,
  templateUrl: './user-profile.html',
  styleUrls: ['./user-profile.css'],
  imports: [CommonModule, FormsModule, RouterLink]
})
export class UserProfileComponent implements OnInit {

  profile: any = null;
  loading = true;
  successMsg = '';
  errorMsg = '';
  
  // 1. Define Image Properties
  displayImageUrl: string | null = null;
  readonly IMAGE_BASE_URL = 'http://localhost:8080/uploads/';

  constructor(
    private service: UserProfileService,
    private cd: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadProfile();
  }

  loadProfile() {
    this.loading = true;

    this.service.getMyProfile().subscribe({
      next: (res: any) => {
        console.log("API RESPONSE:", res);
        
        // Handle API response structure
        this.profile = res?.data ? res.data : res;

        // 2. Add Image Cleaning Logic
        if (this.profile && this.profile.image) {
          // Replaces everything that is NOT a letter, number, dot, or hyphen with '_'
          const cleanedName = this.profile.image.replace(/[^a-zA-Z0-9\.\-]/g, '_');
          this.displayImageUrl = `${this.IMAGE_BASE_URL}${cleanedName}`;
        }

        this.loading = false;
        this.cd.detectChanges();
      },
      error: (err) => {
        console.error("ERROR:", err);
        this.errorMsg = 'Failed to load profile';
        this.loading = false;
        this.cd.detectChanges();
      }
    });
  }

  showAccountNumber: boolean = false;
  
  get maskedAccountNumber(): string {
    const accountNumber = this.profile?.accountNumber;
    if (!accountNumber || accountNumber === 'Not provided') {
      return 'Not provided';
    }
    const str = String(accountNumber);
    return '*'.repeat(str.length);
  }

  toggleAccountNumber(): void {
    this.showAccountNumber = !this.showAccountNumber;
  }
}