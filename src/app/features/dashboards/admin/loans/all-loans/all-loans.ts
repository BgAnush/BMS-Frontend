import {
  Component,
  OnInit,
  OnDestroy,
  ChangeDetectorRef,
  ChangeDetectionStrategy
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { Subject } from 'rxjs';
import { finalize, takeUntil } from 'rxjs/operators';

import { LoanService } from '../../../../../core/services/loan.service';


export interface Loan {
  loanId: number;
  loanNumber: string;
  userId: number;
  accountNumber: string;
  loanAmount: number;
  interestRate: number;
  tenureMonths: number;
  emiAmount: number;
  loanType: string;
  status: string;
  createdAt: string;
}


@Component({
  selector: 'app-all-loans',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule
  ],
  templateUrl: './all-loans.html',
  styleUrls: ['./all-loans.css'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AllLoansComponent implements OnInit, OnDestroy {

  // ============================================================
  // DATA
  // ============================================================

  allLoans: Loan[] = [];
  filteredLoans: Loan[] = [];

  // ============================================================
  // UI STATE
  // ============================================================

  loading: boolean = false;
  errorMessage: string = '';

  private destroy$ = new Subject<void>();

  // ============================================================
  // SEARCH & FILTERS
  // ============================================================

  searchTerm: string = '';

  filterType: string = 'ALL';

  filterStatus: string = 'ALL';

  filterAmountRange = {
    min: null as number | null,
    max: null as number | null
  };

  dateRange = {
    start: null as string | null,
    end: null as string | null
  };

  // ============================================================
  // PAGINATION
  // ============================================================

  currentPage: number = 1;

  itemsPerPage: number = 10;

  pageSizeOptions = [5, 10, 25, 50, 100];

  // ============================================================
  // SORTING
  // ============================================================

  sortColumn: keyof Loan = 'createdAt';

  sortDirection: 'asc' | 'desc' = 'desc';

  // ============================================================
  // FILTER OPTIONS
  // ============================================================

  loanTypes = [
    'ALL',
    'PERSONAL',
    'HOME',
    'GOLD'
  ];

  loanStatuses = [
    'ALL',
    'PENDING',
    'REJECTED',
    'ACTIVE',
    'CLOSED'
  ];

  // ============================================================
  // SELECTED LOAN
  // ============================================================

  selectedLoan: Loan | null = null;

  showDetailsModal: boolean = false;


  // ============================================================
  // CONSTRUCTOR
  // ============================================================

  constructor(
    private loanService: LoanService,
    private cdr: ChangeDetectorRef
  ) {}


  // ============================================================
  // INIT
  // ============================================================

  ngOnInit(): void {
    this.loadLoans();
  }


  // ============================================================
  // DESTROY
  // ============================================================

  ngOnDestroy(): void {

    this.destroy$.next();

    this.destroy$.complete();
  }


  // ============================================================
  // LOAD ALL LOANS FROM BACKEND
  // ============================================================

  loadLoans(): void {

    this.loading = true;

    this.errorMessage = '';

    this.cdr.markForCheck();

    this.loanService
      .getAllLoans()
      .pipe(
        takeUntil(this.destroy$),

        finalize(() => {

          this.loading = false;

          this.cdr.markForCheck();

        })
      )
      .subscribe({

        next: (response: any) => {

          console.log('All Loans API Response:', response);

          /*
           * Depending on your Spring Boot response,
           * the actual loan array may be:
           *
           * response
           * response.data
           * response.content
           *
           * We handle the common cases below.
           */

          if (Array.isArray(response)) {

            this.allLoans = response;

          } else if (Array.isArray(response?.data)) {

            this.allLoans = response.data;

          } else if (Array.isArray(response?.content)) {

            this.allLoans = response.content;

          } else {

            this.allLoans = [];

            console.warn(
              'Unexpected getAllLoans response format:',
              response
            );
          }


          // Apply filters and sorting

          this.applyFilters();

          this.cdr.markForCheck();
        },


        error: (error) => {

          console.error(
            'Error while fetching all loans:',
            error
          );

          this.allLoans = [];

          this.filteredLoans = [];

          this.errorMessage =
            'Unable to load loans. Please try again.';

          this.cdr.markForCheck();
        }

      });
  }


  // ============================================================
  // APPLY FILTERS
  // ============================================================

  applyFilters(): void {

    let filtered = [...this.allLoans];


    // ----------------------------------------------------------
    // SEARCH
    // ----------------------------------------------------------

    if (this.searchTerm.trim()) {

      const term = this.searchTerm
        .toLowerCase()
        .trim();

      filtered = filtered.filter(loan =>

        String(loan.loanNumber ?? '')
          .toLowerCase()
          .includes(term)

        ||

        String(loan.userId ?? '')
          .includes(term)

        ||

        String(loan.loanType ?? '')
          .toLowerCase()
          .includes(term)

        ||

        String(loan.accountNumber ?? '')
          .toLowerCase()
          .includes(term)

      );
    }


    // ----------------------------------------------------------
    // LOAN TYPE
    // ----------------------------------------------------------

    if (this.filterType !== 'ALL') {

      filtered = filtered.filter(
        loan => loan.loanType === this.filterType
      );

    }


    // ----------------------------------------------------------
    // STATUS
    // ----------------------------------------------------------

    if (this.filterStatus !== 'ALL') {

      filtered = filtered.filter(
        loan => loan.status === this.filterStatus
      );

    }


    // ----------------------------------------------------------
    // MIN AMOUNT
    // ----------------------------------------------------------

    if (this.filterAmountRange.min !== null) {

      filtered = filtered.filter(
        loan =>
          Number(loan.loanAmount) >=
          Number(this.filterAmountRange.min)
      );

    }


    // ----------------------------------------------------------
    // MAX AMOUNT
    // ----------------------------------------------------------

    if (this.filterAmountRange.max !== null) {

      filtered = filtered.filter(
        loan =>
          Number(loan.loanAmount) <=
          Number(this.filterAmountRange.max)
      );

    }


    // ----------------------------------------------------------
    // START DATE
    // ----------------------------------------------------------

    if (this.dateRange.start) {

      const startDate =
        new Date(this.dateRange.start);

      startDate.setHours(
        0,
        0,
        0,
        0
      );

      filtered = filtered.filter(loan => {

        const loanDate =
          new Date(loan.createdAt);

        return loanDate >= startDate;

      });

    }


    // ----------------------------------------------------------
    // END DATE
    // ----------------------------------------------------------

    if (this.dateRange.end) {

      const endDate =
        new Date(this.dateRange.end);

      endDate.setHours(
        23,
        59,
        59,
        999
      );

      filtered = filtered.filter(loan => {

        const loanDate =
          new Date(loan.createdAt);

        return loanDate <= endDate;

      });

    }


    // ==========================================================
    // SORTING
    // ==========================================================

    filtered.sort((a: Loan, b: Loan) => {

      let aValue: any =
        a[this.sortColumn];

      let bValue: any =
        b[this.sortColumn];


      // Date sorting

      if (this.sortColumn === 'createdAt') {

        aValue =
          new Date(aValue).getTime();

        bValue =
          new Date(bValue).getTime();

      }


      // String sorting

      else if (
        typeof aValue === 'string' ||
        typeof bValue === 'string'
      ) {

        aValue =
          String(aValue ?? '').toLowerCase();

        bValue =
          String(bValue ?? '').toLowerCase();

      }


      // Number sorting

      else {

        aValue =
          Number(aValue ?? 0);

        bValue =
          Number(bValue ?? 0);

      }


      if (aValue === bValue) {

        return 0;

      }


      const result =
        aValue > bValue
          ? 1
          : -1;


      return this.sortDirection === 'asc'
        ? result
        : -result;

    });


    // ==========================================================
    // UPDATE RESULT
    // ==========================================================

    this.filteredLoans = filtered;

    this.currentPage = 1;

    this.cdr.markForCheck();

  }


  // ============================================================
  // RESET FILTERS
  // ============================================================

  resetFilters(): void {

    this.searchTerm = '';

    this.filterType = 'ALL';

    this.filterStatus = 'ALL';

    this.filterAmountRange = {
      min: null,
      max: null
    };

    this.dateRange = {
      start: null,
      end: null
    };

    this.sortColumn = 'createdAt';

    this.sortDirection = 'desc';

    this.applyFilters();

  }


  // ============================================================
  // CHECK ACTIVE FILTERS
  // ============================================================

  get hasActiveFilters(): boolean {

    return !!(
      this.searchTerm ||

      this.filterType !== 'ALL' ||

      this.filterStatus !== 'ALL' ||

      this.filterAmountRange.min !== null ||

      this.filterAmountRange.max !== null ||

      this.dateRange.start ||

      this.dateRange.end
    );

  }


  // ============================================================
  // REFRESH
  // ============================================================

  refreshData(): void {

    this.resetFilters();

    this.loadLoans();

  }


  // ============================================================
  // PAGINATION
  // ============================================================

  get paginatedLoans(): Loan[] {

    const start =
      (this.currentPage - 1) *
      this.itemsPerPage;

    const end =
      start + this.itemsPerPage;

    return this.filteredLoans.slice(
      start,
      end
    );

  }


  get totalPages(): number {

    return Math.ceil(
      this.filteredLoans.length /
      this.itemsPerPage
    );

  }


  get displayedRange(): string {

    const total =
      this.filteredLoans.length;


    if (total === 0) {

      return '0 loans';

    }


    const start =
      (this.currentPage - 1) *
      this.itemsPerPage + 1;


    const end =
      Math.min(
        this.currentPage *
        this.itemsPerPage,
        total
      );


    return `${start}-${end} of ${total}`;

  }


  // ============================================================
  // STATISTICS
  // ============================================================

  get totalLoans(): number {

    return this.filteredLoans.length;

  }


  get uniqueUsers(): number {

    const uniqueUserIds =
      new Set(
        this.filteredLoans.map(
          loan => loan.userId
        )
      );

    return uniqueUserIds.size;

  }


  get totalLoanAmount(): number {

    return this.filteredLoans.reduce(
      (sum, loan) =>
        sum + Number(loan.loanAmount || 0),
      0
    );

  }


  get averageLoanAmount(): number {

    return this.totalLoans > 0
      ? this.totalLoanAmount /
        this.totalLoans
      : 0;

  }


  // ============================================================
  // SORTING
  // ============================================================

  sortBy(column: keyof Loan): void {

    if (this.sortColumn === column) {

      this.sortDirection =
        this.sortDirection === 'asc'
          ? 'desc'
          : 'asc';

    } else {

      this.sortColumn = column;

      this.sortDirection = 'asc';

    }

    this.applyFilters();

  }


  getSortIcon(
    column: keyof Loan
  ): string {

    if (
      this.sortColumn !== column
    ) {

      return '↕';

    }

    return this.sortDirection === 'asc'
      ? '↑'
      : '↓';

  }


  // ============================================================
  // CHANGE PAGE
  // ============================================================

  changePage(page: number): void {

    if (
      page >= 1 &&
      page <= this.totalPages
    ) {

      this.currentPage = page;

      this.cdr.markForCheck();

    }

  }


  // ============================================================
  // CHANGE PAGE SIZE
  // ============================================================

  changePageSize(size: number): void {

    this.itemsPerPage = size;

    this.currentPage = 1;

    this.cdr.markForCheck();

  }


  // ============================================================
  // DELETE LOAN
  // ============================================================

  deleteLoan(loan: Loan): void {

    const confirmed =
      confirm(
        `Are you sure you want to delete loan ${loan.loanNumber}? This action cannot be undone.`
      );


    if (!confirmed) {

      return;

    }


    this.loading = true;

    this.errorMessage = '';

    this.cdr.markForCheck();


    this.loanService
      .deleteLoan(loan.loanNumber)
      .pipe(
        takeUntil(this.destroy$),

        finalize(() => {

          this.loading = false;

          this.cdr.markForCheck();

        })
      )
      .subscribe({

        next: (response) => {

          console.log(
            'Loan deleted successfully:',
            response
          );


          // Remove deleted loan from local array

          this.allLoans =
            this.allLoans.filter(
              l =>
                l.loanNumber !==
                loan.loanNumber
            );


          // Re-apply filters

          this.applyFilters();


          // Close modal if deleted loan was selected

          if (
            this.selectedLoan?.loanNumber ===
            loan.loanNumber
          ) {

            this.closeDetailsModal();

          }


          this.cdr.markForCheck();

        },


        error: (error) => {

          console.error(
            'Error deleting loan:',
            error
          );


          this.errorMessage =
            'Unable to delete loan. Please try again.';

          this.cdr.markForCheck();

        }

      });

  }


  // ============================================================
  // VIEW LOAN DETAILS
  // ============================================================

  viewLoanDetails(loan: Loan): void {

    this.selectedLoan = loan;

    this.showDetailsModal = true;

    this.cdr.markForCheck();

  }


  // ============================================================
  // CLOSE DETAILS MODAL
  // ============================================================

  closeDetailsModal(): void {

    this.showDetailsModal = false;

    this.selectedLoan = null;

    this.cdr.markForCheck();

  }


  // ============================================================
  // FORMAT AMOUNT
  // ============================================================

  formatAmount(amount: number): string {

    return new Intl.NumberFormat(
      'en-IN',
      {
        style: 'currency',
        currency: 'INR',
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      }
    ).format(
      Number(amount || 0)
    );

  }


  // ============================================================
  // STATUS BADGE
  // ============================================================

  getStatusBadgeClass(
    status: string
  ): string {

    switch (status) {

      case 'APPROVED':

      case 'ACTIVE':

        return 'status-approved';


      case 'PENDING':

        return 'status-pending';


      case 'REJECTED':

        return 'status-rejected';


      case 'CLOSED':

        return 'status-closed';


      case 'DEFAULTED':

        return 'status-defaulted';


      default:

        return 'status-pending';

    }

  }


  // ============================================================
  // EXPORT CSV
  // ============================================================

  exportToCSV(): void {

    if (
      this.filteredLoans.length === 0
    ) {

      return;

    }


    const headers = [

      'Loan Number',

      'User ID',

      'Account Number',

      'Loan Amount',

      'Loan Type',

      'Status',

      'Interest Rate',

      'Tenure (Months)',

      'EMI Amount',

      'Created Date'

    ];


    const csvRows = [
      headers.join(',')
    ];


    for (
      const loan of this.filteredLoans
    ) {

      const values = [

        `"${loan.loanNumber}"`,

        loan.userId,

        `"${loan.accountNumber}"`,

        loan.loanAmount,

        `"${loan.loanType}"`,

        `"${loan.status}"`,

        loan.interestRate ?? '-',

        loan.tenureMonths ?? '-',

        loan.emiAmount ?? '-',

        `"${loan.createdAt}"`

      ];


      csvRows.push(
        values.join(',')
      );

    }


    const blob = new Blob(
      [csvRows.join('\n')],
      {
        type:
          'text/csv;charset=utf-8;'
      }
    );


    const link =
      document.createElement('a');


    const url =
      URL.createObjectURL(blob);


    link.href = url;


    link.setAttribute(
      'download',
      `all_loans_${new Date()
        .toISOString()
        .split('T')[0]}.csv`
    );


    document.body.appendChild(link);

    link.click();

    document.body.removeChild(link);

    URL.revokeObjectURL(url);

  }

}