import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AccountService } from '../../../../../core/services/account.service';

@Component({
  selector: 'app-account-create',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './account-create.html',
  styleUrls: ['./account-create.css']
})
export class AccountCreate {

  account = {
    userId: null,
    accountNumber: '',
    accType: '',
    balance: null,
    branchLocation: ''
  };

  loading = false;
  successMsg = '';
  errorMsg = '';

  constructor(
    private service: AccountService,
    private router: Router
  ) {}

  createAccount() {

    this.loading = true;
    this.successMsg = '';
    this.errorMsg = '';

    this.service.createAccount(this.account).subscribe({
      next: (res) => {
        console.log("ACCOUNT CREATED:", res);

        this.successMsg = 'Account created successfully!';
        this.loading = false;

        setTimeout(() => {
          this.router.navigate(['/admin-dashboard/accounts']);
        }, 1000);
      },
      error: (err) => {
        console.error(err);
        this.errorMsg = 'Failed to create account';
        this.loading = false;
      }
    });
  }

  cancel() {
    this.router.navigate(['/admin-dashboard/accounts']);
  }
}