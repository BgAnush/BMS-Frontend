import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { UserProfileService } from '../user-profile/user-profile.service';

@Component({
  selector: 'app-update-profile',
  standalone: true,
  imports: [CommonModule, FormsModule,RouterModule],
  templateUrl: './update-profile.html',
  styleUrls: ['./update-profile.css']
})
export class UpdateProfileComponent implements OnInit {

  profile: any = null;   // ✅ IMPORTANT
  loading = true;
  successMsg = '';
  errorMsg = '';

  constructor(
    private service: UserProfileService,
    private router: Router,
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

        // ✅ Handle both API formats
        this.profile = res?.data ? res.data : res;

        this.loading = false;

        // 🔥 Fix UI not updating issue
        this.cd.detectChanges();
      },
      error: (err) => {
        console.error(err);
        this.errorMsg = 'Failed to load profile';
        this.loading = false;
      }
    });
  }

  updateProfile() {
    this.loading = true;

    const payload = {
      fullName: this.profile.fullName,
      mobileNumber: this.profile.mobileNumber,
      address: this.profile.address,
      about: this.profile.about
    };

    this.service.updateMyProfile(payload).subscribe({
      next: () => {
        this.successMsg = 'Profile updated successfully!';
        this.loading = false;

        // ✅ redirect correctly
        setTimeout(() => {
          this.router.navigate(['/user/profile']);
        }, 1000);
      },
      error: (err) => {
        console.error(err);
        this.errorMsg = 'Update failed!';
        this.loading = false;
      }
    });
  }
}