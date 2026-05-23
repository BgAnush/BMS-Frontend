import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TransactionService } from '../../../../core/services/transaction.service';
import { ToastService } from '../../../../shared/toast/toast.service';
import { LoanService } from '../../../../core/services/loan.service';
import { UserService } from '../../../../core/services/user.service';

@Component({
  selector: 'app-user-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  templateUrl: './user-dashboard.html',
  styleUrls: ['./user-dashboard.css']
})
export class UserDashboard implements OnInit {

  // ========================
  // FORM FIELDS
  // ========================
  depositAmount: number | null = null;
  withdrawAmount: number | null = null;
  transferAmount: number | null = null;
  targetAccount: string = '';

  // ========================
  // UI STATE
  // ========================
  selectedOperation: string = '';
  loading = false;

  // ========================
  // DASHBOARD DATA
  // ========================
  accountBalance: number = 0;
  activeLoansCount: number = 0;

  constructor(
    private router: Router,
    private transactionService: TransactionService,
    private loanService: LoanService,
    private userService: UserService,
    private toast: ToastService,
    private cdr: ChangeDetectorRef
  ) {}

  // ========================
  // INIT
  // ========================
  ngOnInit(): void {
    this.loadDashboardData();
  }

  // ========================
  // LOAD DATA
  // ========================
  loadDashboardData() {
    this.loadAccountBalance();
    this.loadLoans();
  }

  loadAccountBalance() {
    this.userService.getMyAccount().subscribe({
      next: (res: any) => {
        this.accountBalance = res.balance || 0;
        this.cdr.detectChanges();
      },
      error: () => {
        this.toast.show('Failed to load balance ❌', 'error');
      }
    });
  }

loadLoans() {
  this.loanService.getMyLoans().subscribe({
    next: (res: any[]) => {

      console.log("LOANS API RESPONSE:", res); // 🔥 DEBUG

      // ✅ SAFE FILTER (handles case issues + spaces)
      const activeLoans = res.filter(loan =>
        loan.status &&
        loan.status.trim().toUpperCase() === 'ACTIVE'
      );

      this.activeLoansCount = activeLoans.length;

      console.log("ACTIVE LOANS:", activeLoans);
      console.log("COUNT:", this.activeLoansCount);

      this.cdr.detectChanges();
    },
    error: () => {
      this.toast.show('Failed to load loans ❌', 'error');
    }
  });
}

  // ========================
  // LOGOUT
  // ========================
  logout(): void {
    sessionStorage.clear();
    localStorage.clear();
    this.router.navigate(['/login']);
  }

  // ========================
  // OPERATION CHANGE
  // ========================
  onOperationChange(): void {

    // CLEAR ALL VALUES FIRST
    this.depositAmount = null;
    this.withdrawAmount = null;
    this.transferAmount = null;
    this.targetAccount = '';

    // UI refresh
    this.cdr.detectChanges();
  }

  // ========================
  // DEPOSIT
  // ========================
  deposit() {
    if (!this.depositAmount || this.depositAmount <= 0) {
      this.toast.show('Enter valid deposit amount ❌', 'error');
      return;
    }

    this.loading = true;

    this.transactionService.deposit(this.depositAmount).subscribe({
      next: () => {
        this.loading = false;
        this.toast.show('Deposit Successful 💰', 'success');
        this.depositAmount = null;
        this.loadAccountBalance(); // refresh balance
      },
      error: () => {
        this.loading = false;
        this.toast.show('Deposit Failed ❌', 'error');
      }
    });
  }

  // ========================
  // WITHDRAW
  // ========================
  withdraw() {
    if (!this.withdrawAmount || this.withdrawAmount <= 0) {
      this.toast.show('Enter valid withdraw amount ❌', 'error');
      return;
    }

    this.loading = true;

    this.transactionService.withdraw(this.withdrawAmount).subscribe({
      next: () => {
        this.loading = false;
        this.toast.show('Withdraw Successful 💸', 'success');
        this.withdrawAmount = null;
        this.loadAccountBalance();
      },
      error: () => {
        this.loading = false;
        this.toast.show('Withdraw Failed ❌', 'error');
      }
    });
  }

  // ========================
  // TRANSFER
  // ========================
  transfer() {
    if (!this.targetAccount || !this.transferAmount || this.transferAmount <= 0) {
      this.toast.show('Enter valid transfer details ❌', 'error');
      return;
    }

    this.loading = true;

    this.transactionService.transfer(this.targetAccount, this.transferAmount).subscribe({
      next: () => {
        this.loading = false;
        this.toast.show('Transfer Successful 🔄', 'success');
        this.targetAccount = '';
        this.transferAmount = null;
        this.loadAccountBalance();
      },
      error: () => {
        this.loading = false;
        this.toast.show('Transfer Failed ❌', 'error');
      }
    });
  }
}