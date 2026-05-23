import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LoanService } from '../../../../../core/services/loan.service';
import { ChangeDetectorRef } from '@angular/core';
@Component({
  selector: 'app-pending-loans',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './pending-loans.html',
  styleUrl:'./pending-loans.css'
})
export class PendingLoansComponent implements OnInit {

  loans: any[] = [];
  loading = false;

  constructor(private loanService: LoanService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadPendingLoans();
  }

  // 📥 GET pending loans
 loadPendingLoans() {
  this.loading = true;
  this.loanService.getPendingLoans().subscribe({
    next: (res: any) => {
      this.loans = res;
      this.loading = false;
      this.cdr.detectChanges(); // 3. Force UI update
    },
    error: (err) => {
      this.loading = false;
      this.cdr.detectChanges();
    }
  });
}

  // ✅ APPROVE LOAN
  approveLoan(loanNumber: string) {
    this.loanService.approveLoan(loanNumber).subscribe({
      next: () => {
        alert('Loan Approved');
        this.loadPendingLoans();
      },
      error: (err) => console.error(err)
    });
  }

  // ❌ REJECT LOAN
  rejectLoan(loanNumber: string) {
    this.loanService.rejectLoan(loanNumber).subscribe({
      next: () => {
        alert('Loan Rejected');
        this.loadPendingLoans();
      },
      error: (err) => console.error(err)
    });
  }
}