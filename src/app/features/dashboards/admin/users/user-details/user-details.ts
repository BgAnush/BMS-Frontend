import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { UserService } from '../../../../../core/services/user.service';

@Component({
  selector: 'app-user-details',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './user-details.html',
  styleUrls: ['./user-details.css']
})
export class UserDetails implements OnInit {
  user: any = null;
  loading = true;
  errorMsg = '';
  displayImageUrl: string | null = null; 

  // Points to Gateway
  readonly IMAGE_BASE_URL = 'http://localhost:8080/uploads/';

  constructor(
    private route: ActivatedRoute,
    private service: UserService,
    private router: Router,
    private cd: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadUser();
  }

  loadUser() {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) {
      this.errorMsg = 'Invalid user ID';
      this.loading = false;
      return;
    }

    this.service.getUserById(+id).subscribe({
      next: (res: any) => {
        this.user = res;
        
        if (this.user && this.user.image) {
          // This MUST match your Java Backend Regex exactly
          // It replaces everything that is NOT a letter, number, dot, or hyphen
          const cleanedName = this.user.image.replace(/[^a-zA-Z0-9\.\-]/g, '_');
          this.displayImageUrl = `${this.IMAGE_BASE_URL}${cleanedName}`;
        }

        this.loading = false;
        this.cd.detectChanges();
      },
      error: (err) => {
        console.error("Profile Load Error:", err);
        this.errorMsg = 'Failed to load user details';
        this.loading = false;
      }
    });
  }

  goBack() { 
    this.router.navigate(['/admin-dashboard/users']); 
  }

  editUser() { 
    if (this.user) {
      this.router.navigate(['/admin-dashboard/update-user', this.user.profileId]); 
    }
  }
}