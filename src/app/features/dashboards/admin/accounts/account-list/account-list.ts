import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AccountService } from '../../../../../core/services/account.service';

@Component({
  selector: 'app-account-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './account-list.html',
  styleUrls: ['./account-list.css']
})
export class AccountListComponent implements OnInit {

  accounts: any[] = [];
  filteredAccounts: any[] = [];
  loading = true;
  searchTerm = '';
  filterType = 'all';
  selectedAccount: any = null;
  showModal = false;
  modalMode: 'view' | 'delete' = 'view';
  
  // Toast properties
  toastMessage: string = '';
  toastType: 'success' | 'error' | 'info' = 'success';
  toastTimeout: any;

  // Account types for filter
  accountTypes = ['Savings', 'Current', 'Salary', 'Fixed Deposit', 'Recurring Deposit'];

  constructor(
    private service: AccountService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadAccounts();
  }

  // Show toast notification
  showToast(message: string, type: 'success' | 'error' | 'info' = 'success') {
    // Clear existing timeout
    if (this.toastTimeout) {
      clearTimeout(this.toastTimeout);
    }
    
    this.toastMessage = message;
    this.toastType = type;
    this.cdr.detectChanges();
    
    // Auto hide after 3 seconds
    this.toastTimeout = setTimeout(() => {
      this.toastMessage = '';
      this.cdr.detectChanges();
    }, 3000);
  }

  // Hide toast manually
  hideToast() {
    if (this.toastTimeout) {
      clearTimeout(this.toastTimeout);
    }
    this.toastMessage = '';
    this.cdr.detectChanges();
  }

  loadAccounts() {
    this.loading = true;
    this.cdr.detectChanges();

    this.service.getAllAccounts().subscribe({
      next: (data) => {
        this.accounts = data || [];
        this.applyFilters();
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error("Failed to load accounts", err);
        this.showToast('Failed to load accounts. Please try again.', 'error');
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  applyFilters() {
    let filtered = [...this.accounts];
    
    // Apply search filter
    if (this.searchTerm) {
      const term = this.searchTerm.toLowerCase();
      filtered = filtered.filter(acc => 
        acc.accountNumber?.toString().toLowerCase().includes(term) ||
        acc.userId?.toString().toLowerCase().includes(term) ||
        acc.branchLocation?.toLowerCase().includes(term) ||
        acc.accType?.toLowerCase().includes(term)
      );
    }
    
    // Apply type filter
    if (this.filterType !== 'all') {
      filtered = filtered.filter(acc => 
        acc.accType?.toLowerCase() === this.filterType.toLowerCase()
      );
    }
    
    this.filteredAccounts = filtered;
  }

  onSearchChange() {
    this.applyFilters();
  }

  setFilterType(type: string) {
    this.filterType = type;
    this.applyFilters();
  }

  clearFilters() {
    this.searchTerm = '';
    this.filterType = 'all';
    this.applyFilters();
    this.showToast('Filters cleared successfully', 'info');
  }

  view(acc: any) {
    this.selectedAccount = acc;
    this.modalMode = 'view';
    this.showModal = true;
  }

  edit(acc: any) {
    this.router.navigate(['/admin-dashboard/accounts/edit', acc.accountNumber]);
  }

  confirmDelete(acc: any) {
    this.selectedAccount = acc;
    this.modalMode = 'delete';
    this.showModal = true;
  }

  deleteAccount() {
    if (!this.selectedAccount) return;
    
    this.loading = true;
    this.showModal = false;
    this.cdr.detectChanges();

    this.service.deleteAccount(this.selectedAccount.accountNumber).subscribe({
      next: () => {
        // Remove from local array
        this.accounts = this.accounts.filter(a => a.accountNumber !== this.selectedAccount.accountNumber);
        this.applyFilters();
        this.loading = false;
        this.cdr.detectChanges();
        this.showToast(`Account ${this.selectedAccount.accountNumber} deleted successfully`, 'success');
      },
      error: (err) => {
        console.error("Failed to delete account", err);
        this.loading = false;
        this.cdr.detectChanges();
        this.showToast('Failed to delete account. Please try again.', 'error');
      }
    });
  }

  closeModal() {
    this.showModal = false;
    this.selectedAccount = null;
  }

  getStatusClass(status: boolean): string {
    return status ? 'status-active' : 'status-inactive';
  }

  getAccountTypeClass(type: string): string {
    const typeMap: { [key: string]: string } = {
      'Savings': 'account-type-savings',
      'Current': 'account-type-current',
      'Salary': 'account-type-salary',
      'Fixed Deposit': 'account-type-fd',
      'Recurring Deposit': 'account-type-rd'
    };
    return typeMap[type] || 'account-type-default';
  }

  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 2
    }).format(amount || 0);
  }

  refreshAccounts() {
    this.loadAccounts();
    this.showToast('Refreshing accounts...', 'info');
  }
}