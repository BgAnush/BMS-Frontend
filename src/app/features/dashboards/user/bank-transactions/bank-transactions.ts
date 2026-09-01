import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { TransactionService } from '../../../../core/services/transaction.service';

@Component({
  selector: 'app-bank-transactions',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterModule
  ],
  templateUrl: './bank-transactions.html',
  styleUrls: ['./bank-transactions.css']
})
export class BankTransactions implements OnInit {

  // ============================================================
  // DATA
  // ============================================================

  transactions: any[] = [];
  filteredTransactions: any[] = [];

  loading = false;
  errorMessage = '';

  // ============================================================
  // FILTERS
  // ============================================================

  filters = {
    type: '',
    direction: '',
    searchTerm: ''
  };

  constructor(
    private transactionService: TransactionService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadTransactions();
  }

  // ============================================================
  // LOAD TRANSACTIONS
  // ============================================================

  loadTransactions(): void {
    this.loading = true;
    this.errorMessage = '';

    this.transactionService.getMyTransactions().subscribe({
      next: (data: any[]) => {
        try {
          const rawData = data || [];

          this.transactions = rawData
            .map((t: any) => {
              const rawType = String(t?.type || '').trim().toUpperCase();

              // Determine Flow Direction (CREDIT / DEBIT) directly from DB SQL string
              let direction = 'DEBIT';

              if (
                rawType.includes('CREDIT') ||
                rawType === 'DEPOSIT' ||
                rawType === 'LOAN_CREDIT'
              ) {
                direction = 'CREDIT';
              } else if (
                rawType.includes('DEBIT') ||
                rawType === 'WITHDRAW' ||
                rawType === 'WITHDRAWAL' ||
                rawType === 'CARD_PAYMENT' ||
                rawType === 'LOAN_CLOSED' ||
                rawType === 'LOAN_CLOSURE'
              ) {
                direction = 'DEBIT';
              } else if (rawType === 'TRANSFER') {
                direction = (t.targetAccountNumber && t.targetAccountNumber !== t.accountNumber) 
                  ? 'DEBIT' 
                  : 'CREDIT';
              }

              return {
                ...t,
                type: rawType, // Keeps exact SQL string (LOAN_CREDIT, DEPOSIT, etc.)
                direction: direction,
                timeValue: t?.transactionDate ? new Date(t.transactionDate).getTime() : 0
              };
            })
            .sort((a: any, b: any) => b.timeValue - a.timeValue);

          this.applyFilters();
        } catch (error) {
          console.error('Transaction processing error:', error);
          this.errorMessage = 'There was an error processing your transaction records.';
          this.transactions = [];
          this.filteredTransactions = [];
        } finally {
          this.loading = false;
          this.cdr.detectChanges();
        }
      },
      error: (error) => {
        console.error('Transaction API error:', error);
        this.errorMessage = 'Unable to load transactions. Please try again later.';
        this.transactions = [];
        this.filteredTransactions = [];
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  // ============================================================
  // APPLY FILTERS
  // ============================================================

  applyFilters(): void {
    if (!this.transactions?.length) {
      this.filteredTransactions = [];
      return;
    }

    const search = this.filters.searchTerm?.toLowerCase().trim() || '';

    this.filteredTransactions = this.transactions.filter((t: any) => {
      // Filter by Exact Type
      if (
        this.filters.type &&
        t.type !== this.filters.type.toUpperCase()
      ) {
        return false;
      }

      // Filter by Direction (CREDIT / DEBIT)
      if (
        this.filters.direction &&
        t.direction !== this.filters.direction.toUpperCase()
      ) {
        return false;
      }

      // Filter by Account Search
      if (search) {
        const fromAccount = String(t.accountNumber || '').toLowerCase();
        const toAccount = String(t.targetAccountNumber || '').toLowerCase();

        if (!fromAccount.includes(search) && !toAccount.includes(search)) {
          return false;
        }
      }

      return true;
    });

    this.cdr.detectChanges();
  }

  clearFilters(): void {
    this.filters = { type: '', direction: '', searchTerm: '' };
    this.applyFilters();
  }

  // ============================================================
  // HELPERS
  // ============================================================

  getBadgeClass(type: string): string {
    switch (type?.toUpperCase()) {
      case 'DEPOSIT': return 'badge-deposit';
      case 'WITHDRAW':
      case 'WITHDRAWAL': return 'badge-withdraw';
      case 'TRANSFER': return 'badge-transfer';
      case 'LOAN_CREDIT':
      case 'LOAN_CLOSED':
      case 'LOAN_CLOSURE': return 'badge-loan';
      case 'CARD_PAYMENT': return 'badge-card';
      default: return 'badge-default';
    }
  }

  getDirectionLabel(direction: string): string {
    switch (direction) {
      case 'CREDIT': return 'Received';
      case 'DEBIT': return 'Sent';
      default: return 'Unknown';
    }
  }

  getDirectionIcon(direction: string): string {
    switch (direction) {
      case 'CREDIT': return '↑';
      case 'DEBIT': return '↓';
      default: return '•';
    }
  }

  trackByTransactionId(index: number, item: any): number {
    return item.id;
  }
}