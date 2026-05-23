import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { AccountService } from '../../../../../core/services/account.service';

@Component({
  selector: 'app-account-details',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './account-details.html',
  styleUrls: ['./account-details.css']
})
export class AccountDetails implements OnInit {

  account: any = null;
  loading = true;
  errorMsg = '';

  constructor(
    private route: ActivatedRoute,
    private service: AccountService,
    private router: Router,
    private cd: ChangeDetectorRef   
  ) {}

  ngOnInit(): void {
    this.loadAccount();
  }

  loadAccount() {

    const accountNumber = this.route.snapshot.paramMap.get('id');

    if (!accountNumber) {
      this.errorMsg = 'Invalid account number';
      this.loading = false;
      return;
    }

    this.loading = true;

    this.service.getAccount(accountNumber).subscribe({
      next: (data) => {

        console.log("ACCOUNT DETAILS:", data);

        this.account = { ...data }; 

        this.loading = false;

        this.cd.detectChanges(); 

      },
      error: (err) => {
        console.error(err);
        this.errorMsg = 'Failed to load account details';
        this.loading = false;
      }
    });
  }

  goBack() {
    this.router.navigate(['/admin-dashboard/accounts']);
  }

  edit() {
    this.router.navigate(['/admin-dashboard/accounts/edit', this.account.accountNumber]);
  }
}