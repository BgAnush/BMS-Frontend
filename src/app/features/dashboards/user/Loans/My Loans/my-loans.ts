import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { LoanService } from '../../../../../core/services/loan.service';

interface Loan {
  loanNumber: string;
  loanAmount: number;
  status: 'ACTIVE' | 'PENDING' | 'REJECTED' | 'CLOSED';
}

@Component({
  selector: 'app-my-loans',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './my-loans.html',
  styleUrl: './my-loans.css'
})
export class MyLoansComponent implements OnInit {

  loans: Loan[] = [];
  activeLoans: Loan[] = [];
  closedLoans: Loan[] = [];
  otherLoans: Loan[] = [];

  loading: boolean = false;
  errorMsg: string = '';

  totalLoanAmount: number = 0;
  activeLoansCount: number = 0;
  closedLoansCount: number = 0;
  totalLoansCount: number = 0;

  // Apply loan fields
  amount: number = 0;
  tenureMonths: number = 0;
  loanType: string = 'PERSONAL';

  constructor(
    private loanService: LoanService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadLoans();
  }

  // Load loans from API
  loadLoans(): void {
    this.loading = true;
    this.errorMsg = '';

    this.loanService.getMyLoans().subscribe({
      next: (res: Loan[] | null | undefined) => {
        this.loans = res ? [...res] : [];

        this.categorizeLoans();
        this.calculateSummary();

        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error fetching loans:', err);
        this.errorMsg = 'Failed to load loans';
        this.loading = false;
        this.loans = [];
        this.cdr.detectChanges();
      }
    });
  }

  // Split loans into categories
  categorizeLoans(): void {
    this.activeLoans = this.loans.filter(l => l.status === 'ACTIVE');
    this.closedLoans = this.loans.filter(l => l.status === 'CLOSED');
    this.otherLoans = this.loans.filter(
      l => l.status === 'PENDING' || l.status === 'REJECTED'
    );
  }

  // Calculate summary values
  calculateSummary(): void {
    this.totalLoansCount = this.loans.length;

    // Only active loans contribute to borrowed amount
    this.totalLoanAmount = this.activeLoans.reduce(
      (sum, loan) => sum + Number(loan.loanAmount || 0),
      0
    );

    this.activeLoansCount = this.activeLoans.length;
    this.closedLoansCount = this.closedLoans.length;
  }

  // Navigate to EMI details
  viewEMIs(loanNumber: string): void {
    if (!loanNumber) return;
    this.router.navigate(['/user/loan-details', loanNumber]);
  }

  // Close loan
  closeLoan(loanNumber: string): void {
    if (!loanNumber) return;

    const confirmClose = confirm('Are you sure you want to close this loan?');
    if (!confirmClose) return;

    this.loanService.closeLoan(loanNumber).subscribe({
      next: () => {
        alert('Loan Closed Successfully');
        this.loadLoans();
      },
      error: (err) => {
        console.error('Closure failed:', err);
        alert('Failed to close loan');
      }
    });
  }

  // Apply new loan
  applyLoan(): void {
    if (!this.amount || !this.tenureMonths || !this.loanType) {
      alert('Please fill all fields');
      return;
    }

    const payload = {
      loanAmount: this.amount,
      tenureMonths: this.tenureMonths,
      loanType: this.loanType
    };

    this.loanService.applyLoan(payload).subscribe({
      next: () => {
        alert('Loan applied successfully');
        this.amount = 0;
        this.tenureMonths = 0;
        this.loanType = 'PERSONAL';
        this.loadLoans();
      },
      error: (err) => {
        console.error('Loan application failed:', err);
        alert('Failed to apply loan');
      }
    });
  }
}