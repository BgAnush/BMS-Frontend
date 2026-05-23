import { Component, OnInit, ChangeDetectorRef, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { Subscription } from 'rxjs';

import { CreditCardService } from '../../../../../core/services/credit-card.service';
import { ToastService } from '../../../../../shared/toast/toast.service';

@Component({
  selector: 'app-credit-card-transaction',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './credit-card-transaction.html',
  styleUrls: ['./credit-card-transaction.css']
})
export class CreditCardTransactionComponent implements OnInit, OnDestroy {
  
  // Transactions data
  transactions: any[] = [];
  
  // UI States
  loading = false;
  showFilters = false;
  
  // Form model
  form = {
    cardNumber: '',
    pin: '',
    amount: null as number | null,
    merchant: '',
    type: 'PAYMENT'
  };
  
  // Dropdown options
  transactionTypes = [
    { value: 'PURCHASE', label: 'Purchase', icon: '🛍️', color: '#3b82f6' },
    { value: 'PAYMENT', label: 'Payment', icon: '💳', color: '#10b981' }
  ];
  
  // Filters
  filters = {
    type: '',
    minAmount: null as number | null,
    maxAmount: null as number | null,
    dateFrom: '',
    dateTo: ''
  };
  
  // Statistics
  stats = {
    totalSpent: 0,
    totalPayments: 0,
    averageAmount: 0,
    transactionCount: 0
  };
  
  private subscriptions: Subscription = new Subscription();
  
  constructor(
    private service: CreditCardService,
    private toast: ToastService,
    private cdr: ChangeDetectorRef
  ) {}
  
  ngOnInit() {
    this.loadTransactions();
  }
  
  ngOnDestroy() {
    this.subscriptions.unsubscribe();
  }
  
  // Load all transactions
  loadTransactions() {
    this.loading = true;
    
    const sub = this.service.getTransactions().subscribe({
      next: (res) => {
        this.transactions = res || [];
        this.calculateStats();
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Load transactions error:', err);
        this.toast.show('Failed to load transactions', 'error');
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
    
    this.subscriptions.add(sub);
  }
  
  // Calculate statistics
  calculateStats() {
    if (!this.transactions.length) {
      this.stats = { totalSpent: 0, totalPayments: 0, averageAmount: 0, transactionCount: 0 };
      return;
    }
    
    const total = this.transactions.reduce((sum, t) => sum + (t.amount || 0), 0);
    const payments = this.transactions.filter(t => t.type === 'PAYMENT').length;
    
    this.stats = {
      totalSpent: total,
      totalPayments: payments,
      averageAmount: total / this.transactions.length,
      transactionCount: this.transactions.length
    };
  }
  
  // Submit transaction
  makePayment() {
    // Validation
    if (!this.validateForm()) {
      return;
    }
    
    this.loading = true;
    this.cdr.detectChanges();
    
    const sub = this.service.makeTransaction(this.form).subscribe({
      next: (res) => {
        const typeLabel = this.getTransactionLabel(this.form.type);
        this.toast.show(`${typeLabel} completed successfully`, 'success');
        this.resetForm();
        this.loadTransactions();
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Transaction error:', err);
        const errMsg = err?.error?.message || 'Transaction failed';
        this.toast.show(errMsg, 'error');
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
    
    this.subscriptions.add(sub);
  }
  
  // Form validation
  validateForm(): boolean {
    if (!this.form.cardNumber || !this.form.cardNumber.trim()) {
      this.toast.show('Please enter card number', 'error');
      return false;
    }
    
    if (!this.form.pin || this.form.pin.length < 4) {
      this.toast.show('Please enter valid PIN (minimum 4 digits)', 'error');
      return false;
    }
    
    if (!this.form.amount || this.form.amount <= 0) {
      this.toast.show('Please enter valid amount', 'error');
      return false;
    }
    
    if (this.form.amount > 100000) {
      this.toast.show('Amount exceeds maximum limit', 'error');
      return false;
    }
    
    if (!this.form.merchant || !this.form.merchant.trim()) {
      this.toast.show('Please enter merchant name', 'error');
      return false;
    }
    
    return true;
  }
  
  // Check if transaction is debit (negative)
  isDebitTransaction(type: string): boolean {
    // PURCHASE and PAYMENT are debits (negative)
    // CARD_BILL_PAYMENT is credit (positive)
    return type === 'PURCHASE' || type === 'PAYMENT';
  }
  
  // Get transaction display amount with sign
  getTransactionDisplayAmount(transaction: any): string {
    const amount = transaction.amount || 0;
    const isDebit = this.isDebitTransaction(transaction.type);
    
    if (isDebit) {
      return `- ${this.formatCurrency(amount)}`;
    } else {
      return `+ ${this.formatCurrency(amount)}`;
    }
  }
  
  // Get transaction type label
  getTransactionLabel(type: string): string {
    const found = this.transactionTypes.find(t => t.value === type);
    return found ? found.label : type;
  }
  
  // Get transaction icon
  getTransactionIcon(type: string): string {
    const found = this.transactionTypes.find(t => t.value === type);
    return found ? found.icon : '💰';
  }
  
  // Get status badge class
  getStatusClass(status: string): string {
    const statusMap: { [key: string]: string } = {
      'SUCCESS': 'status-success',
      'PENDING': 'status-pending',
      'FAILED': 'status-failed',
      'COMPLETED': 'status-success',
      'PROCESSING': 'status-pending'
    };
    return statusMap[status?.toUpperCase()] || 'status-default';
  }
  
  // Reset form
  resetForm() {
    this.form = {
      cardNumber: '',
      pin: '',
      amount: null,
      merchant: '',
      type: 'PAYMENT'
    };
  }
  
  // Reset filters
  resetFilters() {
    this.filters = {
      type: '',
      minAmount: null,
      maxAmount: null,
      dateFrom: '',
      dateTo: ''
    };
  }
  
  // Get filtered transactions
  getFilteredTransactions(): any[] {
    let filtered = [...this.transactions];
    
    if (this.filters.type) {
      filtered = filtered.filter(t => t.type === this.filters.type);
    }
    
    if (this.filters.minAmount) {
      filtered = filtered.filter(t => t.amount >= this.filters.minAmount!);
    }
    
    if (this.filters.maxAmount) {
      filtered = filtered.filter(t => t.amount <= this.filters.maxAmount!);
    }
    
    if (this.filters.dateFrom) {
      filtered = filtered.filter(t => new Date(t.date) >= new Date(this.filters.dateFrom!));
    }
    
    if (this.filters.dateTo) {
      filtered = filtered.filter(t => new Date(t.date) <= new Date(this.filters.dateTo!));
    }
    
    return filtered;
  }
  
  // Format currency
  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 2
    }).format(amount);
  }
  
  // Format date
  formatDate(date: string): string {
    if (!date) return 'N/A';
    return new Date(date).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }
  
  // Toggle filters
  toggleFilters() {
    this.showFilters = !this.showFilters;
  }
}