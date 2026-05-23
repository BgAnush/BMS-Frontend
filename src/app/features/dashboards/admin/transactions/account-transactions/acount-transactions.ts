import { Component, ChangeDetectorRef, ChangeDetectionStrategy, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TransactionService } from '../../../../../core/services/transaction.service';
import { ToastService } from '../../../../../shared/toast/toast.service';
import { finalize, Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

export interface Transaction {
  id: string | number;
  accountNumber: string;
  targetAccountNumber?: string;
  amount: number;
  type: 'DEPOSIT' | 'WITHDRAWAL' | 'TRANSFER' | 'PAYMENT' | 'WITHDRAW';
  transactionDate: string;
  description?: string;
}

@Component({
  selector: 'app-account-transactions',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './account-transactions.html',
  styleUrls: ['./account-transactions.css'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AccountTransactionsComponent implements OnDestroy {
  // Input Data
  accountNumber: string = '';
  transactions: Transaction[] = [];
  
  // States
  loading: boolean = false;
  searchPerformed: boolean = false;
  private destroy$ = new Subject<void>();
  
  // Pagination
  currentPage: number = 1;
  itemsPerPage: number = 10;
  
  // Sorting & Filtering
  sortColumn: keyof Transaction = 'transactionDate';
  sortDirection: 'asc' | 'desc' = 'desc';
  filterType: string = 'ALL';
  dateRange = { start: null as string | null, end: null as string | null };

  transactionTypes = ['ALL', 'DEPOSIT', 'WITHDRAWAL', 'WITHDRAW', 'TRANSFER', 'PAYMENT'];

  constructor(
    private transactionService: TransactionService,
    private toast: ToastService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  search(accountInput: HTMLInputElement): void {
    const val = accountInput.value.trim();
    if (!val) {
      this.toast.show('Please enter an account number', 'warning');
      accountInput.focus();
      return;
    }

    // Validate account number format (alphanumeric, 8-20 chars)
    const accountRegex = /^[A-Za-z0-9]{8,20}$/;
    if (!accountRegex.test(val)) {
      this.toast.show('Invalid account number format. Must be 8-20 alphanumeric characters.', 'error');
      return;
    }

    this.loading = true;
    this.searchPerformed = true;
    this.currentPage = 1;
    this.transactions = [];
    this.resetFilters();
    this.cdr.markForCheck();

    this.transactionService.getTransactionsByAccount(val)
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
          this.accountNumber = val;
          
          if (this.transactions.length === 0) {
            this.toast.show('No transactions found for this account', 'info');
          } else {
            this.toast.show(`Successfully loaded ${this.transactions.length} transaction(s)`, 'success');
          }
        },
        error: (error) => {
          console.error('Error fetching transactions:', error);
          this.toast.show('Failed to fetch transactions. Please try again.', 'error');
          this.transactions = [];
        }
      });
  }

  // Filtered and Sorted Transactions
  get filteredTransactions(): Transaction[] {
    let filtered = [...this.transactions];
    
    // Filter by Type
    if (this.filterType !== 'ALL') {
      filtered = filtered.filter(tx => tx.type.toUpperCase() === this.filterType.toUpperCase());
    }
    
    // Filter by Date Range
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
    
    // Sort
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
    
    return filtered;
  }

  // Paginated Transactions
  get paginatedTransactions(): Transaction[] {
    const start = (this.currentPage - 1) * this.itemsPerPage;
    const end = start + this.itemsPerPage;
    return this.filteredTransactions.slice(start, end);
  }

  // Total Pages
  get totalPages(): number {
    const total = this.filteredTransactions.length;
    return total > 0 ? Math.ceil(total / this.itemsPerPage) : 1;
  }

  // Display Range
  get displayedRange(): string {
    const total = this.filteredTransactions.length;
    if (total === 0) return '0 transactions';
    const start = (this.currentPage - 1) * this.itemsPerPage + 1;
    const end = Math.min(this.currentPage * this.itemsPerPage, total);
    return `${start}-${end} of ${total}`;
  }

  // Summary Statistics
  get totalDebit(): number {
    return this.filteredTransactions
      .filter(tx => ['WITHDRAWAL', 'WITHDRAW', 'PAYMENT', 'TRANSFER'].includes(tx.type.toUpperCase()))
      .reduce((sum, tx) => sum + tx.amount, 0);
  }

  get totalCredit(): number {
    return this.filteredTransactions
      .filter(tx => ['DEPOSIT'].includes(tx.type.toUpperCase()))
      .reduce((sum, tx) => sum + tx.amount, 0);
  }

  get netBalance(): number {
    return this.totalCredit - this.totalDebit;
  }

  // Sort Method
  sortBy(column: keyof Transaction): void {
    if (this.sortColumn === column) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortColumn = column;
      this.sortDirection = 'asc';
    }
    this.currentPage = 1;
    this.cdr.markForCheck();
  }

  getSortIconClass(column: keyof Transaction): string {
    if (this.sortColumn !== column) return 'sort-unsorted';
    return this.sortDirection === 'asc' ? 'sort-asc' : 'sort-desc';
  }

  // Change Page
  changePage(page: number): void {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
      this.cdr.markForCheck();
    }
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

  // Get Amount Class
  getAmountClass(type: string): string {
    return ['DEPOSIT'].includes(type.toUpperCase()) ? 'amount-positive' : 'amount-negative';
  }

  // Clear Search
  clearSearch(): void {
    this.accountNumber = '';
    this.searchPerformed = false;
    this.transactions = [];
    this.resetFilters();
    this.currentPage = 1;
    this.sortColumn = 'transactionDate';
    this.sortDirection = 'desc';
    this.cdr.markForCheck();
  }

  // Reset Filters
  resetFilters(): void {
    this.filterType = 'ALL';
    this.dateRange = { start: null, end: null };
  }

  // Clear Filters
  clearFilters(): void {
    this.resetFilters();
    this.currentPage = 1;
    this.cdr.markForCheck();
    this.toast.show('Filters cleared', 'info');
  }

  // Export to CSV
  exportToCSV(): void {
    if (this.filteredTransactions.length === 0) {
      this.toast.show('No data to export', 'warning');
      return;
    }

    const headers = ['ID', 'Account Number', 'Target Account', 'Amount', 'Type', 'Date', 'Description'];
    const csvRows = [headers.join(',')];
    
    for (const tx of this.filteredTransactions) {
      const values = [
        `"${tx.id}"`,
        `"${tx.accountNumber}"`,
        `"${tx.targetAccountNumber || '-'}"`,
        tx.amount,
        `"${tx.type}"`,
        `"${new Date(tx.transactionDate).toLocaleString()}"`,
        `"${(tx.description || '-').replace(/"/g, '""')}"`
      ];
      csvRows.push(values.join(','));
    }
    
    const blob = new Blob([csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.href = url;
    link.setAttribute('download', `transactions_${this.accountNumber}_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    
    this.toast.show(`Exported ${this.filteredTransactions.length} transactions successfully`, 'success');
  }

  // Get Transaction Count Text
  getTransactionCountText(): string {
    const count = this.filteredTransactions.length;
    const total = this.transactions.length;
    if (count === total) return `Total ${count} transactions`;
    return `Showing ${count} of ${total} transactions`;
  }
}