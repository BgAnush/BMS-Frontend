import { Component, OnInit, OnDestroy, ChangeDetectorRef, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subject } from 'rxjs';
import { takeUntil, finalize } from 'rxjs/operators';

import { LoanService } from '../../../../../core/services/loan.service'; 

export interface EMI {
  loanId: string | number;
  emiNumber: number;
  dueDate: string;
  amount: number;
  status: 'PENDING' | 'PAID' | 'OVERDUE' | 'CLOSED';
  paidDate?: string;
  lateFee?: number;
  principalAmount?: number;
  interestAmount?: number;
  remainingBalance?: number;
}

@Component({
  selector: 'app-all-emis',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './all-emis.html',
  styleUrls: ['./all-emis.css'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AllEmisComponent implements OnInit, OnDestroy {

  // =========================
  // DATA
  // =========================
  allEmis: EMI[] = [];
  filteredEmis: EMI[] = [];

  selectedEmi: EMI | null = null;
  showDetailsModal = false;

  // =========================
  // UI STATE
  // =========================
  loading = false;
  showClosed = false;

  private destroy$ = new Subject<void>();

  // =========================
  // FILTERS
  // =========================
  searchTerm = '';
  selectedLoanId = '';
  filterStatus = 'ALL';
  filterAmountRange = { min: null as number | null, max: null as number | null };
  dateRange = { start: null as string | null, end: null as string | null };

  statusOptions = ['ALL', 'PENDING', 'PAID', 'OVERDUE', 'CLOSED'];

  // =========================
  // PAGINATION
  // =========================
  currentPage = 1;
  itemsPerPage = 10;
  pageSizeOptions = [5, 10, 25, 50, 100];

  // =========================
  // SORTING
  // =========================
  sortColumn: keyof EMI = 'dueDate';
  sortDirection: 'asc' | 'desc' = 'asc';

  constructor(
    private emiService: LoanService,
    private cdr: ChangeDetectorRef
  ) {}

  // =========================
  // INIT
  // =========================
  ngOnInit(): void {
    this.loadAllEmis();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  // =========================
  // LOAD DATA FROM API
  // =========================
  loadAllEmis(): void {
    this.loading = true;
    this.cdr.markForCheck();

    this.emiService.getAllEmis()
      .pipe(
        takeUntil(this.destroy$),
        finalize(() => {
          this.loading = false;
          this.cdr.markForCheck();
        })
      )
      .subscribe({
        next: (data: EMI[]) => {

          this.allEmis = this.showClosed
            ? data
            : data.filter(e => e.status !== 'CLOSED');

          this.applyFilters();
        },
        error: (err) => {
          console.error('EMI load failed', err);
          this.allEmis = [];
          this.filteredEmis = [];
        }
      });
  }

  // =========================
  // FILTERS
  // =========================
  applyFilters(): void {
    let filtered = [...this.allEmis];

    if (this.searchTerm.trim()) {
      const term = this.searchTerm.toLowerCase();
      filtered = filtered.filter(e =>
        e.loanId.toString().includes(term) ||
        e.emiNumber.toString().includes(term)
      );
    }

    if (this.selectedLoanId.trim()) {
      filtered = filtered.filter(e =>
        e.loanId.toString().includes(this.selectedLoanId)
      );
    }

    if (this.filterStatus !== 'ALL') {
      filtered = filtered.filter(e => e.status === this.filterStatus);
    }

    if (this.filterAmountRange.min !== null) {
      filtered = filtered.filter(e => e.amount >= this.filterAmountRange.min!);
    }

    if (this.filterAmountRange.max !== null) {
      filtered = filtered.filter(e => e.amount <= this.filterAmountRange.max!);
    }

    // Sorting
    filtered.sort((a: any, b: any) => {
      let aVal = a[this.sortColumn];
      let bVal = b[this.sortColumn];

      if (this.sortColumn === 'dueDate' || this.sortColumn === 'paidDate') {
        aVal = new Date(aVal || 0).getTime();
        bVal = new Date(bVal || 0).getTime();
      }

      if (aVal === bVal) return 0;
      const res = aVal > bVal ? 1 : -1;
      return this.sortDirection === 'asc' ? res : -res;
    });

    this.filteredEmis = filtered;
    this.currentPage = 1;
    this.cdr.markForCheck();
  }

  resetFilters(): void {
    this.searchTerm = '';
    this.selectedLoanId = '';
    this.filterStatus = 'ALL';
    this.filterAmountRange = { min: null, max: null };
    this.dateRange = { start: null, end: null };
    this.applyFilters();
  }

  refreshData(): void {
    this.resetFilters();
    this.loadAllEmis();
  }

  // =========================
  // CLOSED EMI TOGGLE
  // =========================
  hideClosedEmis(): void {
    this.showClosed = false;
    this.loadAllEmis();
  }

  showClosedEmis(): void {
    this.showClosed = true;
    this.loadAllEmis();
  }

  // =========================
  // PAGINATION
  // =========================
  get paginatedEmis(): EMI[] {
    const start = (this.currentPage - 1) * this.itemsPerPage;
    return this.filteredEmis.slice(start, start + this.itemsPerPage);
  }
  get totalEmis(): number {
  return this.filteredEmis.length;
}

get pendingCount(): number {
  return this.filteredEmis.filter(e => e.status === 'PENDING').length;
}

get overdueCount(): number {
  return this.filteredEmis.filter(e => e.status === 'OVERDUE').length;
}

get paidCount(): number {
  return this.filteredEmis.filter(e => e.status === 'PAID').length;
}

  get totalPages(): number {
    return Math.ceil(this.filteredEmis.length / this.itemsPerPage);
  }

  get displayedRange(): string {
    const total = this.filteredEmis.length;
    if (!total) return '0 EMIs';

    const start = (this.currentPage - 1) * this.itemsPerPage + 1;
    const end = Math.min(this.currentPage * this.itemsPerPage, total);

    return `${start}-${end} of ${total}`;
  }

  changePage(page: number): void {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
      this.cdr.markForCheck();
    }
  }

  changePageSize(size: number): void {
    this.itemsPerPage = Number(size);
    this.currentPage = 1;
  }

  // =========================
  // SORTING
  // =========================
  sortBy(column: keyof EMI): void {
    if (this.sortColumn === column) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortColumn = column;
      this.sortDirection = 'asc';
    }
    this.applyFilters();
  }

  getSortIcon(column: keyof EMI): string {
    if (this.sortColumn !== column) return '↕';
    return this.sortDirection === 'asc' ? '↑' : '↓';
  }

  // =========================
  // MODAL
  // =========================
  viewEmiDetails(emi: EMI): void {
    this.selectedEmi = emi;
    this.showDetailsModal = true;
  }

  closeDetailsModal(): void {
    this.showDetailsModal = false;
    this.selectedEmi = null;
  }

  // =========================
  // CSV EXPORT
  // =========================
  exportToCSV(): void {
    if (!this.filteredEmis.length) return;

    const headers = ['LoanId', 'EMI', 'DueDate', 'Amount', 'Status'];

    const rows = this.filteredEmis.map(e =>
      [e.loanId, e.emiNumber, e.dueDate, e.amount, e.status].join(',')
    );

    const csv = [headers.join(','), ...rows].join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);

    const a = document.createElement('a');
    a.href = url;
    a.download = 'emis.csv';
    a.click();

    window.URL.revokeObjectURL(url);
  }

  // =========================
  // HELPERS
  // =========================
  formatAmount(amount: number): string {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR'
    }).format(amount);
  }

  getStatusBadgeClass(status: string): string {
    switch (status) {
      case 'PAID': return 'status-paid';
      case 'PENDING': return 'status-pending';
      case 'OVERDUE': return 'status-overdue';
      case 'CLOSED': return 'status-closed';
      default: return 'status-pending';
    }
  }

  getDaysOverdue(dueDate: string): number {
    const due = new Date(dueDate);
    const today = new Date();

    const diff = today.getTime() - due.getTime();
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));

    return days > 0 ? days : 0;
  }

  
  // =========================
  // FLAGS
  // =========================
  get hasActiveFilters(): boolean {
    return !!(
      this.searchTerm ||
      this.selectedLoanId ||
      this.filterStatus !== 'ALL' ||
      this.filterAmountRange.min ||
      this.filterAmountRange.max ||
      this.dateRange.start ||
      this.dateRange.end
    );
  }
}