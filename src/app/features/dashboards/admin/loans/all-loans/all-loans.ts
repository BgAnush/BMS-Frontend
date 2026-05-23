import { Component, OnInit, OnDestroy, ChangeDetectorRef, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subject } from 'rxjs';
import { finalize, takeUntil } from 'rxjs/operators';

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
  imports: [CommonModule, FormsModule],
  templateUrl: './all-loans.html',
  styleUrls: ['./all-loans.css'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AllLoansComponent implements OnInit, OnDestroy {
  // Data
  allLoans: Loan[] = [];
  filteredLoans: Loan[] = [];
  
  // UI State
  loading: boolean = false;
  private destroy$ = new Subject<void>();
  
  // Search and Filters
  searchTerm: string = '';
  filterType: string = 'ALL';
  filterStatus: string = 'ALL';
  filterAmountRange = { min: null as number | null, max: null as number | null };
  dateRange = { start: null as string | null, end: null as string | null };
  
  // Pagination
  currentPage: number = 1;
  itemsPerPage: number = 10;
  pageSizeOptions = [5, 10, 25, 50, 100];
  
  // Sorting
  sortColumn: keyof Loan = 'createdAt';
  sortDirection: 'asc' | 'desc' = 'desc';
  
  // Filter Options
  loanTypes = ['ALL', 'PERSONAL', 'HOME', 'CAR', 'EDUCATION', 'BUSINESS', 'GOLD'];
  loanStatuses = ['ALL', 'PENDING', 'APPROVED', 'REJECTED', 'ACTIVE', 'CLOSED', 'DEFAULTED'];
  
  // Selected loan for details
  selectedLoan: Loan | null = null;
  showDetailsModal: boolean = false;

  constructor(
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadMockData();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadMockData(): void {
    this.loading = true;
    this.cdr.markForCheck();

    // Simulate API call with the provided data
    setTimeout(() => {
      const mockData: Loan[] = [
        {
          loanId: 1,
          loanNumber: "GL-27243672",
          userId: 2,
          accountNumber: "403503",
          loanAmount: 50000,
          interestRate: 7.5,
          tenureMonths: 12,
          emiAmount: 4337.8708442703055,
          loanType: "GOLD",
          status: "ACTIVE",
          createdAt: "2026-04-26T20:25:53.40452"
        }
      ];
      
      this.allLoans = mockData;
      this.applyFilters();
      this.loading = false;
      this.cdr.markForCheck();
    }, 500);
  }

  applyFilters(): void {
    let filtered = [...this.allLoans];
    
    // Search filter
    if (this.searchTerm.trim()) {
      const term = this.searchTerm.toLowerCase().trim();
      filtered = filtered.filter(loan => 
        loan.loanNumber.toLowerCase().includes(term) ||
        loan.userId.toString().includes(term) ||
        loan.loanType.toLowerCase().includes(term) ||
        loan.accountNumber.includes(term)
      );
    }
    
    // Loan type filter
    if (this.filterType !== 'ALL') {
      filtered = filtered.filter(loan => loan.loanType === this.filterType);
    }
    
    // Status filter
    if (this.filterStatus !== 'ALL') {
      filtered = filtered.filter(loan => loan.status === this.filterStatus);
    }
    
    // Amount range filter
    if (this.filterAmountRange.min !== null) {
      filtered = filtered.filter(loan => loan.loanAmount >= this.filterAmountRange.min!);
    }
    if (this.filterAmountRange.max !== null) {
      filtered = filtered.filter(loan => loan.loanAmount <= this.filterAmountRange.max!);
    }
    
    // Date range filter
    if (this.dateRange.start) {
      const startDate = new Date(this.dateRange.start);
      startDate.setHours(0, 0, 0, 0);
      filtered = filtered.filter(loan => new Date(loan.createdAt) >= startDate);
    }
    if (this.dateRange.end) {
      const endDate = new Date(this.dateRange.end);
      endDate.setHours(23, 59, 59, 999);
      filtered = filtered.filter(loan => new Date(loan.createdAt) <= endDate);
    }
    
    // Sorting
    filtered.sort((a: any, b: any) => {
      let aVal = a[this.sortColumn];
      let bVal = b[this.sortColumn];
      
      if (this.sortColumn === 'createdAt') {
        aVal = new Date(aVal).getTime();
        bVal = new Date(bVal).getTime();
      } else if (typeof aVal === 'string') {
        aVal = aVal.toLowerCase();
        bVal = bVal.toLowerCase();
      } else if (typeof aVal === 'number') {
        aVal = Number(aVal);
        bVal = Number(bVal);
      }
      
      if (aVal === bVal) return 0;
      const result = aVal > bVal ? 1 : -1;
      return this.sortDirection === 'asc' ? result : -result;
    });
    
    this.filteredLoans = filtered;
    this.currentPage = 1;
    this.cdr.markForCheck();
  }

  resetFilters(): void {
    this.searchTerm = '';
    this.filterType = 'ALL';
    this.filterStatus = 'ALL';
    this.filterAmountRange = { min: null, max: null };
    this.dateRange = { start: null, end: null };
    this.sortColumn = 'createdAt';
    this.sortDirection = 'desc';
    this.applyFilters();
  }

  get hasActiveFilters(): boolean {
    return !!(this.searchTerm || 
      this.filterType !== 'ALL' || 
      this.filterStatus !== 'ALL' || 
      this.filterAmountRange.min || 
      this.filterAmountRange.max || 
      this.dateRange.start || 
      this.dateRange.end);
  }

  refreshData(): void {
    this.resetFilters();
    this.loadMockData();
  }

  // Pagination
  get paginatedLoans(): Loan[] {
    const start = (this.currentPage - 1) * this.itemsPerPage;
    const end = start + this.itemsPerPage;
    return this.filteredLoans.slice(start, end);
  }

  get totalPages(): number {
    return Math.ceil(this.filteredLoans.length / this.itemsPerPage);
  }

  get displayedRange(): string {
    const total = this.filteredLoans.length;
    if (total === 0) return '0 loans';
    const start = (this.currentPage - 1) * this.itemsPerPage + 1;
    const end = Math.min(this.currentPage * this.itemsPerPage, total);
    return `${start}-${end} of ${total}`;
  }

  // Statistics
  get totalLoans(): number {
    return this.filteredLoans.length;
  }

  get uniqueUsers(): number {
    const uniqueUserIds = new Set(this.filteredLoans.map(loan => loan.userId));
    return uniqueUserIds.size;
  }

  get totalLoanAmount(): number {
    return this.filteredLoans.reduce((sum, loan) => sum + loan.loanAmount, 0);
  }

  get averageLoanAmount(): number {
    return this.totalLoans > 0 ? this.totalLoanAmount / this.totalLoans : 0;
  }

  // Sorting
  sortBy(column: keyof Loan): void {
    if (this.sortColumn === column) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortColumn = column;
      this.sortDirection = 'asc';
    }
    this.applyFilters();
  }

  getSortIcon(column: keyof Loan): string {
    if (this.sortColumn !== column) return '↕';
    return this.sortDirection === 'asc' ? '↑' : '↓';
  }

  changePage(page: number): void {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
      this.cdr.markForCheck();
    }
  }

  changePageSize(size: number): void {
    this.itemsPerPage = size;
    this.currentPage = 1;
    this.cdr.markForCheck();
  }

  // Delete Loan
  deleteLoan(loan: Loan): void {
    if (confirm(`Are you sure you want to delete loan ${loan.loanNumber}? This action cannot be undone.`)) {
      this.loading = true;
      this.cdr.markForCheck();

      // Simulate API delete
      setTimeout(() => {
        this.allLoans = this.allLoans.filter(l => l.loanId !== loan.loanId);
        this.applyFilters();
        this.loading = false;
        this.cdr.markForCheck();
        
        // Show success message (you can integrate with toast service)
        console.log(`Loan ${loan.loanNumber} has been deleted successfully`);
      }, 500);
    }
  }

  // View Loan Details
  viewLoanDetails(loan: Loan): void {
    this.selectedLoan = loan;
    this.showDetailsModal = true;
    this.cdr.markForCheck();
  }

  closeDetailsModal(): void {
    this.showDetailsModal = false;
    this.selectedLoan = null;
    this.cdr.markForCheck();
  }

  // Helper Methods
  formatAmount(amount: number): string {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(amount);
  }

  getStatusBadgeClass(status: string): string {
    switch(status) {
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

  exportToCSV(): void {
    if (this.filteredLoans.length === 0) {
      return;
    }

    const headers = ['Loan Number', 'User ID', 'Account Number', 'Loan Amount', 'Loan Type', 'Status', 'Interest Rate', 'Tenure (Months)', 'EMI Amount', 'Created Date'];
    const csvRows = [headers.join(',')];
    
    for (const loan of this.filteredLoans) {
      const values = [
        `"${loan.loanNumber}"`,
        loan.userId,
        `"${loan.accountNumber}"`,
        loan.loanAmount,
        loan.loanType,
        loan.status,
        loan.interestRate || '-',
        loan.tenureMonths || '-',
        loan.emiAmount || '-',
        loan.createdAt
      ];
      csvRows.push(values.join(','));
    }
    
    const blob = new Blob([csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.href = url;
    link.setAttribute('download', `all_loans_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }
}