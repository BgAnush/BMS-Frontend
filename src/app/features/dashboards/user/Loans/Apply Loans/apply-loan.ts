/* apply-loan.component.ts - Your existing code (unchanged) */
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { LoanService } from '../../../../../core/services/loan.service';
import { ToastService } from '../../../../../shared/toast/toast.service';

@Component({
  selector: 'app-apply-loan',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './apply-loan.html',
  styleUrl: './apply-loan.css'
})
export class ApplyLoanComponent {

  amount: number = 0;
  tenureMonths: number = 0;
  loanType: string = 'PERSONAL';

  constructor(
    private loanService: LoanService,
    private router: Router,
    private toast: ToastService
  ) {}

  // Helper method to get interest rate based on loan type
  getInterestRate(): number {
    switch (this.loanType) {
      case 'PERSONAL': return 10.5;
      case 'GOLD': return 8.5;
      case 'HOME': return 9.0;
      default: return 10.5;
    }
  }

  // Calculate EMI using formula: EMI = P * r * (1+r)^n / ((1+r)^n - 1)
  calculateEMI(): number {
    if (!this.amount || !this.tenureMonths || this.amount <= 0 || this.tenureMonths <= 0) {
      return 0;
    }
    
    const principal = this.amount;
    const monthlyRate = this.getInterestRate() / (12 * 100);
    const tenure = this.tenureMonths;
    
    if (monthlyRate === 0) return principal / tenure;
    
    const emi = principal * monthlyRate * Math.pow(1 + monthlyRate, tenure) / (Math.pow(1 + monthlyRate, tenure) - 1);
    return emi;
  }

  // Calculate total payable amount
  calculateTotalPayable(): number {
    return this.calculateEMI() * this.tenureMonths;
  }

  applyLoan() {
    // Basic Validation
    if (this.amount <= 0 || this.tenureMonths <= 0) {
      this.toast.show("Please enter valid amount and tenure", "error");
      return;
    }

    const data = {
      amount: this.amount,
      tenureMonths: this.tenureMonths,
      loanType: this.loanType
    };

    this.loanService.applyLoan(data).subscribe({
      next: (res) => {
        this.toast.show(`Loan Applied Successfully! Ref: ${res.loanId}`, 'success');
        this.router.navigate(['/user/my-loans']);
      },
      error: (err) => {
        const errorMsg = err.error?.message || "Loan application failed";
        this.toast.show(errorMsg, "error");
      }
    });
  }
}