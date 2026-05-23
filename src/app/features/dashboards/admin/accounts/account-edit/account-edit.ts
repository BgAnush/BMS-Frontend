import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AccountService } from '../../../../../core/services/account.service';

@Component({
  selector: 'app-account-edit',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './account-edit.html',
  styleUrls: ['./account-edit.css']
})
export class AccountEdit implements OnInit {
  account: any = {}; 
  loading = true;
  errorMsg = '';
  successMsg = '';

  constructor(
    private service: AccountService,
    private route: ActivatedRoute,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    const accNo = this.route.snapshot.paramMap.get('id'); 
    if (accNo) {
      this.loadAccount(accNo);
    }
  }

  loadAccount(id: string) {
    this.loading = true;
    // Fix: Changed getAccountById to getAccount to match your Service
    this.service.getAccount(id).subscribe({
      next: (data: any) => { // Added :any to fix TS7006
        this.account = data;
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (err: any) => { // Added :any to fix TS7006
        console.error("Fetch Error:", err);
        this.errorMsg = "Could not find account " + id;
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  updateAccount() {
    this.service.updateAccount(this.account.accountNumber, this.account).subscribe({
      next: () => {
        this.successMsg = "Account updated successfully!";
        setTimeout(() => this.router.navigate(['/admin-dashboard/accounts']), 1500);
      },
      error: () => {
        this.errorMsg = "Update failed.";
        this.cdr.detectChanges();
      }
    });
  }

  cancel() {
    this.router.navigate(['/admin-dashboard/accounts']);
  }
}