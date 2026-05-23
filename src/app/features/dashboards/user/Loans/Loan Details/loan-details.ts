import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

// Import your custom service
import { LoanService } from '../../../../../core/services/loan.service';

/**
 * Interface representing the structure of an EMI object.
 * Strictly typed to ensure data integrity throughout the component.
 */
interface Emi {
  emiNumber: number;
  amount: number;
  dueDate: string;
  status: 'PAID' | 'PENDING';
}

@Component({
  selector: 'app-loan-details',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './loan-details.html',
  styleUrl: './loan-details.css'
})
export class LoanDetailsComponent implements OnInit, OnDestroy {
  // ==========================================
  // PROPERTIES & STATE
  // ==========================================
  public loanNumber: string = '';
  public emis: Emi[] = [];
  public isLoading: boolean = false;
  public isProcessingPayment: boolean = false;

  // Summary dashboard variables
  public paidEmisCount: number = 0;
  public remainingEmisCount: number = 0;
  public totalLoanAmount: number = 0;

  // Subject used for unsubscribing from observables to prevent memory leaks
  private destroy$ = new Subject<void>();

  constructor(
    private route: ActivatedRoute,
    private loanService: LoanService,
    private cdr: ChangeDetectorRef
  ) {
    console.log('LoanDetailsComponent initialized');
  }

  // ==========================================
  // LIFECYCLE HOOKS
  // ==========================================

  /**
   * Initialize component by subscribing to route parameters.
   * This ensures that if the user navigates between different loans, 
   * the data refreshes automatically.
   */
  ngOnInit(): void {
    this.route.params
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (params) => {
          this.loanNumber = params['loanNumber'];
          if (this.loanNumber) {
            console.log(`Fetching data for Loan: ${this.loanNumber}`);
            this.loadEMIs();
          } else {
            console.warn('No loan number found in the URL route.');
          }
        },
        error: (err) => console.error('Route parameter subscription error:', err)
      });
  }

  /**
   * Cleanup method to unsubscribe from all active streams when 
   * the component is destroyed.
   */
  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  // ==========================================
  // CORE DATA METHODS
  // ==========================================

  /**
   * Fetches the latest EMI schedule from the LoanService.
   * This method is called during initialization and after every successful payment.
   */
  public loadEMIs(): void {
    this.isLoading = true;

    this.loanService.getUserEmis(this.loanNumber)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res: Emi[] | null | undefined) => {
          // Update the array with a fresh reference to trigger change detection
          this.emis = res ? [...res] : [];
          
          // Recalculate summary metrics based on the fresh data
          this.calculateSummary();
          
          this.isLoading = false;
          // Manually trigger change detection as a backup for async updates
          this.cdr.markForCheck();
        },
        error: (err) => {
          console.error("Critical error loading EMIs:", err);
          this.emis = [];
          this.isLoading = false;
          this.cdr.markForCheck();
        }
      });
  }

  /**
   * Calculates the dashboard metrics (Paid vs Pending).
   * Runs every time the 'emis' array is updated.
   */
  public calculateSummary(): void {
    if (!this.emis || this.emis.length === 0) {
      this.paidEmisCount = 0;
      this.remainingEmisCount = 0;
      this.totalLoanAmount = 0;
      return;
    }

    // Filter logic for payment status
    this.paidEmisCount = this.emis.filter(e => e.status === 'PAID').length;
    this.remainingEmisCount = this.emis.length - this.paidEmisCount;
    
    // Sum total amount for reporting
    this.totalLoanAmount = this.emis.reduce((acc, curr) => acc + curr.amount, 0);
    
    console.log(`Summary updated: ${this.paidEmisCount} Paid, ${this.remainingEmisCount} Pending.`);
  }

  // ==========================================
  // BUSINESS LOGIC & VALIDATION
  // ==========================================

  /**
   * Validation logic to determine if an EMI can currently be paid.
   * Requirement: Status must be PENDING and Due Date must be within 30 days.
   * @param dueDateStr ISO Date string from the API
   * @param status Current payment status
   */
  public isPayable(dueDateStr: string, status: string): boolean {
    if (!dueDateStr || status === 'PAID') {
      return false;
    }

    const today = new Date();
    const dueDate = new Date(dueDateStr);

    // Normalize time to midnight for accurate day-by-day comparison
    today.setHours(0, 0, 0, 0);
    dueDate.setHours(0, 0, 0, 0);

    // Calculate the payment window (Today -> Next 30 Days)
    const maxAllowedDate = new Date(today);
    maxAllowedDate.setDate(today.getDate() + 30);

    // Return true if due date falls within the allowable window
    return dueDate >= today && dueDate <= maxAllowedDate;
  }

  /**
   * Initiates the payment process for a specific EMI.
   * Automatically refreshes the list on success.
   */
  public payEMI(emiNumber: number): void {
    if (!emiNumber || this.isProcessingPayment) {
      return;
    }

    // Confirmation dialog before proceeding
    const confirmPayment = confirm(`Are you sure you want to pay EMI #${emiNumber}?`);
    if (!confirmPayment) return;

    this.isProcessingPayment = true;

    this.loanService.payEmi(this.loanNumber, emiNumber)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response) => {
          console.log('Payment API Response:', response);
          alert(`Success! EMI #${emiNumber} has been recorded. ✅`);
          
          this.isProcessingPayment = false;
          
          // AUTOMATIC REFRESH: Re-trigger the data fetch to update the UI
          this.loadEMIs();
        },
        error: (err) => {
          this.isProcessingPayment = false;
          console.error("Payment transaction failed:", err);
          
          // Attempt to extract error message from backend response
          const errorMessage = err?.error?.message || "Payment could not be processed. Please try again.";
          alert(`Error: ${errorMessage} ❌`);
        }
      });
  }

  /**
   * Utility to return specific CSS classes based on status.
   */
  public getStatusClass(status: string): string {
    return status === 'PAID' ? 'badge-success' : 'badge-warning';
  }
}