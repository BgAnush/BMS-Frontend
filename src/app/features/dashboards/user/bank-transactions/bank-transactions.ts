import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { TransactionService } from '../../../../core/services/transaction.service';

@Component({
  selector: 'app-bank-transactions',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './bank-transactions.html',
  styleUrls: ['./bank-transactions.css']
})
export class BankTransactions implements OnInit {
  // Master list of transactions from API
  transactions: any[] = [];
  // The list actually bound to the HTML table
  filteredTransactions: any[] = [];
  
  loading = false;
  errorMessage = '';

  filters = {
    type: '',
    direction: '',
    searchTerm: ''
  };

  constructor(
    private transactionService: TransactionService,
    private cdr: ChangeDetectorRef // Injected to fix the visibility issue
  ) {}

  ngOnInit(): void {
    this.loadTransactions();
  }

  /**
   * Fetches transactions and prepares them for the view
   */
  loadTransactions(): void {
    this.loading = true;
    this.errorMessage = '';

    this.transactionService.getMyTransactions().subscribe({
      next: (data) => {
        try {
          const rawData = data || [];

          // Map and Format the data
          this.transactions = rawData.map((t: any) => {
            const parsed = this.parseTransactionType(t?.type);
            return {
              ...t,
              direction: parsed.direction,
              baseType: parsed.baseType,
              // Fallback for sorting if date is missing
              timeValue: t?.transactionDate ? new Date(t.transactionDate).getTime() : 0
            };
          }).sort((a: any, b: any) => b.timeValue - a.timeValue);

          // Initial population of the filtered list
          this.applyFilters();
          
        } catch (err) {
          console.error('Data Processing Error:', err);
          this.errorMessage = 'There was an error processing your transaction records.';
        } finally {
          this.loading = false;
          // Trigger change detection to ensure the UI paints the data immediately
          this.cdr.detectChanges();
        }
      },
      error: (err) => {
        console.error('API Connection Error:', err);
        this.errorMessage = 'No Transactions made';
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  /**
   * Resets all filters back to default and refreshes the table
   */
  clearFilters(): void {
    this.filters = { type: '', direction: '', searchTerm: '' };
    this.applyFilters();
  }

  /**
   * Logic to filter the master list based on user input
   */
  applyFilters(): void {
    if (!this.transactions || this.transactions.length === 0) {
      this.filteredTransactions = [];
      return;
    }

    const search = this.filters.searchTerm?.toLowerCase().trim();

    this.filteredTransactions = this.transactions.filter(t => {
      // 1. Transaction Type Filter (DEPOSIT, WITHDRAW, TRANSFER)
      if (this.filters.type && t.baseType !== this.filters.type.toUpperCase()) {
        return false;
      }

      // 2. Flow Filter (CREDIT, DEBIT)
      if (this.filters.direction && t.direction !== this.filters.direction.toUpperCase()) {
        return false;
      }

      // 3. Search Filter (Matches against From or To account numbers)
      if (search) {
        const accFrom = String(t.accountNumber || '').toLowerCase();
        const accTo = String(t.targetAccountNumber || '').toLowerCase();
        if (!accFrom.includes(search) && !accTo.includes(search)) {
          return false;
        }
      }

      return true;
    });

    // Ensure the UI recognizes the new filtered array
    this.cdr.detectChanges();
  }

  /**
   * Splits strings like "CREDIT - TRANSFER" into usable properties
   */
  private parseTransactionType(typeStr: string) {
    if (!typeStr) {
      return { direction: 'UNKNOWN', baseType: 'UNKNOWN' };
    }

    if (typeStr.includes(' - ')) {
      const parts = typeStr.split(' - ');
      return {
        direction: parts[0]?.trim().toUpperCase() || 'UNKNOWN',
        baseType: parts[1]?.trim().toUpperCase() || 'UNKNOWN'
      };
    }

    // Handle cases where the string is just "DEPOSIT" without a prefix
    return { 
      direction: 'UNKNOWN', 
      baseType: typeStr.trim().toUpperCase() 
    };
  }

  /**
   * Returns the CSS class for the status badges
   */
  getBadgeClass(type: string): string {
    if (!type) return 'badge-default';
    
    const typeKey = type.toUpperCase();
    const map: Record<string, string> = {
      'DEPOSIT': 'badge-deposit',
      'WITHDRAW': 'badge-withdraw',
      'TRANSFER': 'badge-transfer'
    };
    
    return map[typeKey] || 'badge-default';
  }

  /**
   * Optimization for Angular's DOM rendering
   */
  trackByTransactionId(index: number, item: any): number {
    return item.id;
  }
}