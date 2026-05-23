import { Component, OnInit, OnDestroy, ChangeDetectorRef, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TransactionService } from '../../../../../core/services/transaction.service';
import { ToastService } from '../../../../../shared/toast/toast.service';
import { Subject } from 'rxjs';
import { takeUntil, finalize } from 'rxjs/operators';

export interface Transaction {
  id: string | number;
  accountNumber: string;
  targetAccountNumber?: string;
  amount: number;
  type: 'DEPOSIT' | 'WITHDRAWAL' | 'TRANSFER' | 'PAYMENT' | 'WITHDRAW';
  transactionDate: string;
  description?: string;
  status?: 'PENDING' | 'COMPLETED' | 'FAILED';
}

@Component({
  selector: 'app-all-transactions',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './all-transactions.html',
  styleUrls: ['./all-transactions.css'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AllTransactionsComponent implements OnInit, OnDestroy {
  transactions: Transaction[] = [];
  filteredTransactions: Transaction[] = [];
  loading: boolean = false;
  private destroy$ = new Subject<void>();
  
  // Search and Filters
  searchTerm: string = '';
  filterType: string = 'ALL';
  filterStatus: string = 'ALL';
  dateRange = { start: null as string | null, end: null as string | null };
  
  // Pagination
  currentPage: number = 1;
  itemsPerPage: number = 10;
  
  // Sorting
  sortColumn: keyof Transaction = 'transactionDate';
  sortDirection: 'asc' | 'desc' = 'desc';
  
  // Filter Options
  transactionTypes = ['ALL', 'DEPOSIT', 'WITHDRAWAL', 'WITHDRAW', 'TRANSFER', 'PAYMENT'];
  statusOptions = ['ALL', 'COMPLETED', 'PENDING', 'FAILED'];
  
  // Statistics
  totalTransactions: number = 0;
  totalAmount: number = 0;
  totalCredit: number = 0;
  totalDebit: number = 0;
  averageTransaction: number = 0;
  
  // Date range presets
  datePresets = [
    { label: 'Today', value: 'today' },
    { label: 'Yesterday', value: 'yesterday' },
    { label: 'Last 7 Days', value: 'last7' },
    { label: 'Last 30 Days', value: 'last30' },
    { label: 'This Month', value: 'thisMonth' },
    { label: 'Last Month', value: 'lastMonth' }
  ];

  constructor(
    private transactionService: TransactionService,
    private toast: ToastService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadTransactions();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadTransactions(): void {
    this.loading = true;
    this.cdr.markForCheck();

    this.transactionService.getAllTransactions()
      .pipe(
        finalize(() => {
          this.loading = false;
          this.cdr.markForCheck();
        }),
        takeUntil(this.destroy$)
      )
      .subscribe({
        next: (res: Transaction[]) => {
          this.transactions = res || [];
          this.applyFilters();
          this.updateStatistics();
          this.toast.show(`Loaded ${this.transactions.length} transactions successfully`, 'success', 3000);
        },
        error: (error) => {
          console.error('Error loading transactions:', error);
          this.toast.show('Failed to load transactions. Please try again.', 'error', 5000);
          this.transactions = [];
          this.filteredTransactions = [];
          this.updateStatistics();
          this.cdr.markForCheck();
        }
      });
  }

  refresh(): void {
    this.resetFilters();
    this.loadTransactions();
  }

  applyFilters(): void {
    let filtered = [...this.transactions];
    
    // Search filter (account number or target account)
    if (this.searchTerm.trim()) {
      const term = this.searchTerm.toLowerCase().trim();
      filtered = filtered.filter(tx => 
        tx.accountNumber.toLowerCase().includes(term) ||
        (tx.targetAccountNumber && tx.targetAccountNumber.toLowerCase().includes(term)) ||
        tx.id.toString().includes(term)
      );
    }
    
    // Transaction type filter
    if (this.filterType !== 'ALL') {
      filtered = filtered.filter(tx => tx.type.toUpperCase() === this.filterType.toUpperCase());
    }
    
    // Status filter
    if (this.filterStatus !== 'ALL' && this.filterStatus) {
      filtered = filtered.filter(tx => tx.status === this.filterStatus);
    }
    
    // Date range filter
    if (this.dateRange.start) {
      const startDate = new Date(this.dateRange.start);
      startDate.setHours(0, 0, 0, 0);
      filtered = filtered.filter(tx => new Date(tx.transactionDate) >= startDate);
    }
    
    if (this.dateRange.end) {
      const endDate = new Date(this.dateRange.end);
      endDate.setHours(23, 59, 59, 999);
      filtered = filtered.filter(tx => new Date(tx.transactionDate) <= endDate);
    }
    
    // Sorting
    filtered.sort((a: any, b: any) => {
      let aVal = a[this.sortColumn];
      let bVal = b[this.sortColumn];
      
      if (this.sortColumn === 'transactionDate') {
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
    this.updateStatistics();
    this.cdr.markForCheck();
  }

  updateStatistics(): void {
    this.totalTransactions = this.filteredTransactions.length;
    this.totalAmount = this.filteredTransactions.reduce((sum, tx) => sum + tx.amount, 0);
    this.totalCredit = this.filteredTransactions
      .filter(tx => ['DEPOSIT'].includes(tx.type.toUpperCase()))
      .reduce((sum, tx) => sum + tx.amount, 0);
    this.totalDebit = this.filteredTransactions
      .filter(tx => ['WITHDRAWAL', 'WITHDRAW', 'PAYMENT', 'TRANSFER'].includes(tx.type.toUpperCase()))
      .reduce((sum, tx) => sum + tx.amount, 0);
    this.averageTransaction = this.totalTransactions > 0 ? this.totalAmount / this.totalTransactions : 0;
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

  // Date Preset
  applyDatePreset(preset: string): void {
    if (!preset) return;
    
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    
    switch(preset) {
      case 'today':
        this.dateRange.start = this.formatDate(today);
        this.dateRange.end = this.formatDate(today);
        break;
      case 'yesterday':
        const yesterday = new Date(today);
        yesterday.setDate(yesterday.getDate() - 1);
        this.dateRange.start = this.formatDate(yesterday);
        this.dateRange.end = this.formatDate(yesterday);
        break;
      case 'last7':
        const last7 = new Date(today);
        last7.setDate(last7.getDate() - 7);
        this.dateRange.start = this.formatDate(last7);
        this.dateRange.end = this.formatDate(today);
        break;
      case 'last30':
        const last30 = new Date(today);
        last30.setDate(last30.getDate() - 30);
        this.dateRange.start = this.formatDate(last30);
        this.dateRange.end = this.formatDate(today);
        break;
      case 'thisMonth':
        const firstDay = new Date(now.getFullYear(), now.getMonth(), 1);
        this.dateRange.start = this.formatDate(firstDay);
        this.dateRange.end = this.formatDate(today);
        break;
      case 'lastMonth':
        const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
        const lastMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0);
        this.dateRange.start = this.formatDate(lastMonth);
        this.dateRange.end = this.formatDate(lastMonthEnd);
        break;
      default:
        return;
    }
    this.applyFilters();
    this.toast.show(`Filter applied: ${this.datePresets.find(p => p.value === preset)?.label}`, 'info', 2000);
  }

  private formatDate(date: Date): string {
    return date.toISOString().split('T')[0];
  }

  // Reset Filters
  resetFilters(): void {
    this.searchTerm = '';
    this.filterType = 'ALL';
    this.filterStatus = 'ALL';
    this.dateRange = { start: null, end: null };
    this.sortColumn = 'transactionDate';
    this.sortDirection = 'desc';
    this.applyFilters();
    this.toast.show('All filters have been cleared', 'info', 2000);
  }

  // Format Amount
  formatAmount(amount: number, type: string): string {
    const formatted = new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(Math.abs(amount));
    
    const isCredit = ['DEPOSIT'].includes(type.toUpperCase());
    return isCredit ? `+ ${formatted}` : `- ${formatted}`;
  }

  getAmountClass(type: string): string {
    return ['DEPOSIT'].includes(type.toUpperCase()) ? 'amount-positive' : 'amount-negative';
  }

  // Export to CSV
  exportToCSV(): void {
    if (this.filteredTransactions.length === 0) {
      this.toast.show('No data to export', 'warning', 3000);
      return;
    }

    const headers = ['ID', 'Account Number', 'Target Account', 'Amount', 'Type', 'Status', 'Date', 'Description'];
    const csvRows = [headers.join(',')];
    
    for (const tx of this.filteredTransactions) {
      const values = [
        `"${tx.id}"`,
        `"${tx.accountNumber}"`,
        `"${tx.targetAccountNumber || '-'}"`,
        tx.amount,
        `"${tx.type}"`,
        `"${tx.status || 'COMPLETED'}"`,
        `"${new Date(tx.transactionDate).toLocaleString()}"`,
        `"${(tx.description || '-').replace(/"/g, '""')}"`
      ];
      csvRows.push(values.join(','));
    }
    
    const blob = new Blob([csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.href = url;
    link.setAttribute('download', `transactions_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    
    this.toast.show(`Exported ${this.filteredTransactions.length} transactions successfully`, 'success', 3000);
  }

  changePage(page: number): void {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
      this.cdr.markForCheck();
    }
  }

  getStatusBadgeClass(status?: string): string {
    if (!status || status === 'COMPLETED') return 'status-completed';
    switch(status) {
      case 'PENDING': return 'status-pending';
      case 'FAILED': return 'status-failed';
      default: return 'status-completed';
    }
  }

  // Helper method to safely get sort icon as HTML
  getSortIconHTML(column: keyof Transaction): string {
    const iconClass = this.getSortIconClass(column);
    if (iconClass === 'sort-unsorted') {
      return `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"/><polyline points="7 10 12 5 17 10"/><polyline points="7 14 12 19 17 14"/></svg>`;
    } else if (iconClass === 'sort-asc') {
      return `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="19" x2="12" y2="5"/><polyline points="5 12 12 5 19 12"/></svg>`;
    } else {
      return `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"/><polyline points="19 12 12 19 5 12"/></svg>`;
    }
  }
}