import { Component, OnInit, OnDestroy, ChangeDetectorRef, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CreditCardService } from '../../../../core/services/credit-card.service';
import { ToastService } from '../../../../shared/toast/toast.service';
import { Subject } from 'rxjs';
import { takeUntil, finalize } from 'rxjs/operators';

export interface Transaction {
  id: number;
  cardId: number;
  amount: number;
  type: 'PURCHASE' | 'WITHDRAWAL' | 'PAYMENT' | 'REFUND';
  merchant: string;
  status: 'PENDING' | 'COMPLETED' | 'FAILED' | 'BLOCKED';
  date?: string;
}

@Component({
  selector: 'app-credit-card-admin',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './credit-card-admin.html',
  styleUrls: ['./credit-card-admin.css'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class CreditCardAdminComponent implements OnInit, OnDestroy {
  // All Transactions
  allTransactions: Transaction[] = [];
  filteredTransactions: Transaction[] = [];
  
  // UI State
  activeView: string = 'transactions';
  loading: boolean = false;
  private destroy$ = new Subject<void>();
  
  // Search and Filters
  searchCardId: string = '';
  searchTerm: string = '';
  filterType: string = 'ALL';
  filterStatus: string = 'ALL';
  dateRange = { start: null as string | null, end: null as string | null };
  
  // Pagination
  currentPage: number = 1;
  itemsPerPage: number = 10;
  
  // Sorting
  sortColumn: keyof Transaction = 'date';
  sortDirection: 'asc' | 'desc' = 'desc';
  
  // Filter Options
  transactionTypes = ['ALL', 'PURCHASE', 'WITHDRAWAL', 'PAYMENT', 'REFUND'];
  statusOptions = ['ALL', 'COMPLETED', 'PENDING', 'FAILED', 'BLOCKED'];
  
  // Block/Unblock Form
  cardId: number | null = null;

  constructor(
    private service: CreditCardService,
    private toast: ToastService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadAllTransactions();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  // Load all transactions on component load
  loadAllTransactions() {
    this.loading = true;
    this.cdr.markForCheck();

    this.service.getAllTransactionsAdmin()
      .pipe(
        finalize(() => {
          this.loading = false;
          this.cdr.markForCheck();
        }),
        takeUntil(this.destroy$)
      )
      .subscribe({
        next: (res: Transaction[]) => {
          this.allTransactions = res || [];
          this.applyFilters();
          this.toast.show(`Loaded ${this.allTransactions.length} transactions successfully`, 'success');
        },
        error: (error) => {
          console.error('Error loading transactions:', error);
          this.toast.show('Failed to load transactions', 'error');
          this.allTransactions = [];
          this.filteredTransactions = [];
          this.cdr.markForCheck();
        }
      });
  }

  // Apply all filters
  applyFilters(): void {
    let filtered = [...this.allTransactions];
    
    // Filter by Card ID
    if (this.searchCardId.trim()) {
      const cardIdNum = parseInt(this.searchCardId);
      if (!isNaN(cardIdNum)) {
        filtered = filtered.filter(tx => tx.cardId === cardIdNum);
      }
    }
    
    // Search filter (merchant or transaction ID)
    if (this.searchTerm.trim()) {
      const term = this.searchTerm.toLowerCase();
      filtered = filtered.filter(tx => 
        tx.merchant.toLowerCase().includes(term) ||
        tx.id.toString().includes(term) ||
        tx.type.toLowerCase().includes(term)
      );
    }
    
    // Transaction type filter
    if (this.filterType !== 'ALL') {
      filtered = filtered.filter(tx => tx.type === this.filterType);
    }
    
    // Status filter
    if (this.filterStatus !== 'ALL') {
      filtered = filtered.filter(tx => tx.status === this.filterStatus);
    }
    
    // Date range filter
    if (this.dateRange.start) {
      const startDate = new Date(this.dateRange.start);
      startDate.setHours(0, 0, 0, 0);
      filtered = filtered.filter(tx => tx.date && new Date(tx.date) >= startDate);
    }
    
    if (this.dateRange.end) {
      const endDate = new Date(this.dateRange.end);
      endDate.setHours(23, 59, 59, 999);
      filtered = filtered.filter(tx => tx.date && new Date(tx.date) <= endDate);
    }
    
    // Apply sorting
    filtered.sort((a: any, b: any) => {
      let aVal = a[this.sortColumn];
      let bVal = b[this.sortColumn];
      
      if (this.sortColumn === 'date') {
        aVal = new Date(aVal).getTime();
        bVal = new Date(bVal).getTime();
      } else if (this.sortColumn === 'amount') {
        aVal = Number(aVal);
        bVal = Number(bVal);
      } else if (typeof aVal === 'string') {
        aVal = aVal.toLowerCase();
        bVal = bVal.toLowerCase();
      }
      
      if (aVal === bVal) return 0;
      const result = aVal > bVal ? 1 : -1;
      return this.sortDirection === 'asc' ? result : -result;
    });
    
    this.filteredTransactions = filtered;
    this.currentPage = 1;
    this.cdr.markForCheck();
  }

  // Reset all filters
  resetFilters(): void {
    this.searchCardId = '';
    this.searchTerm = '';
    this.filterType = 'ALL';
    this.filterStatus = 'ALL';
    this.dateRange = { start: null, end: null };
    this.sortColumn = 'date';
    this.sortDirection = 'desc';
    this.applyFilters();
    this.toast.show('All filters cleared', 'info');
  }

  // Refresh data
  refreshData(): void {
    this.resetFilters();
    this.loadAllTransactions();
  }

  // Pagination
  get paginatedTransactions(): Transaction[] {
    const start = (this.currentPage - 1) * this.itemsPerPage;
    const end = start + this.itemsPerPage;
    return this.filteredTransactions.slice(start, end);
  }

  get totalPages(): number {
    return Math.ceil(this.filteredTransactions.length / this.itemsPerPage);
  }

  get displayedRange(): string {
    const total = this.filteredTransactions.length;
    if (total === 0) return '0 transactions';
    const start = (this.currentPage - 1) * this.itemsPerPage + 1;
    const end = Math.min(this.currentPage * this.itemsPerPage, total);
    return `${start}-${end} of ${total}`;
  }

  // Sorting
  sortBy(column: keyof Transaction): void {
    if (this.sortColumn === column) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortColumn = column;
      this.sortDirection = 'asc';
    }
    this.applyFilters();
  }

  getSortIconClass(column: keyof Transaction): string {
    if (this.sortColumn !== column) return 'sort-unsorted';
    return this.sortDirection === 'asc' ? 'sort-asc' : 'sort-desc';
  }

  changePage(page: number): void {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
      this.cdr.markForCheck();
    }
  }

  // Block Card
  blockCard() {
    if (!this.cardId) {
      this.toast.show('Please enter a Card ID', 'warning');
      return;
    }

    this.loading = true;
    this.cdr.markForCheck();

    this.service.blockCard(this.cardId)
      .pipe(
        finalize(() => {
          this.loading = false;
          this.cdr.markForCheck();
        }),
        takeUntil(this.destroy$)
      )
      .subscribe({
        next: () => {
          this.toast.show(`Card ${this.cardId} has been successfully blocked`, 'success');
          this.cardId = null;
        },
        error: (error) => {
          console.error('Error blocking card:', error);
          this.toast.show('Failed to block card. Please try again.', 'error');
        }
      });
  }

  // Unblock Card
  unblockCard() {
    if (!this.cardId) {
      this.toast.show('Please enter a Card ID', 'warning');
      return;
    }

    this.loading = true;
    this.cdr.markForCheck();

    this.service.unblockCard(this.cardId)
      .pipe(
        finalize(() => {
          this.loading = false;
          this.cdr.markForCheck();
        }),
        takeUntil(this.destroy$)
      )
      .subscribe({
        next: () => {
          this.toast.show(`Card ${this.cardId} has been successfully unblocked`, 'success');
          this.cardId = null;
        },
        error: (error) => {
          console.error('Error unblocking card:', error);
          this.toast.show('Failed to unblock card. Please try again.', 'error');
        }
      });
  }

  // Helper Methods
  formatAmount(amount: number): string {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 2
    }).format(amount);
  }

  getAmountClass(type: string): string {
    if (type === 'PAYMENT') return 'amount-positive';
    if (type === 'PURCHASE' || type === 'WITHDRAWAL') return 'amount-negative';
    return '';
  }

  getStatusBadgeClass(status: string): string {
    switch(status) {
      case 'COMPLETED': return 'status-completed';
      case 'PENDING': return 'status-pending';
      case 'FAILED': return 'status-failed';
      case 'BLOCKED': return 'status-blocked';
      default: return 'status-completed';
    }
  }

  getTypeIcon(type: string): string {
    switch(type) {
      case 'PURCHASE':
        return '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>';
      case 'WITHDRAWAL':
        return '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>';
      case 'PAYMENT':
        return '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="6" width="20" height="12" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/><path d="M7 15h.01"/></svg>';
      case 'REFUND':
        return '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 10H6L4 8L3 10Z"/><path d="M21 14h-3l2 2 1-2Z"/><path d="M3 10v4a4 4 0 0 0 4 4h10a4 4 0 0 0 4-4v-4"/><path d="M21 14v-4a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v4"/></svg>';
      default:
        return '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>';
    }
  }

  // Toggle View
  toggleView(view: string) {
    this.activeView = view;
    if (view === 'transactions') {
      this.cardId = null;
    }
    this.cdr.markForCheck();
  }
}