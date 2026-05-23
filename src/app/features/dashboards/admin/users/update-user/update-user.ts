import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { UserService } from '../../../../../core/services/user.service';

@Component({
  selector: 'app-update-user',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './update-user.html',
  styleUrls: ['./update-user.css']
})
export class UpdateUser implements OnInit {

  user: any = null;
  loading = true;
  successMsg = '';
  errorMsg = '';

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
        console.log("USER DATA:", res);
        this.user = res;
        this.loading = false;
        this.cd.detectChanges(); // 🔥 fixes UI issue
      },
      error: () => {
        this.errorMsg = 'Failed to load user';
        this.loading = false;
      }
    });
  }

  updateUser() {
    const id = this.user.profileId;

    const payload = {
      fullName: this.user.fullName,
      mobileNumber: this.user.mobileNumber,
      address: this.user.address,
      about: this.user.about
    };

    this.service.updateUser(id, payload).subscribe({
      next: () => {
        this.successMsg = 'User updated successfully!';
        
        setTimeout(() => {
          this.router.navigate(['/admin-dashboard/users']);
        }, 1000);
      },
      error: () => {
        this.errorMsg = 'Update failed!';
      }
    });
  }

  cancel() {
    this.router.navigate(['/admin-dashboard/users']);
  }
}