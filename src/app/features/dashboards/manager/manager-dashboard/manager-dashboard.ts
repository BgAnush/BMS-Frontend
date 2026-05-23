import { Component, OnInit } from '@angular/core';
import { Router, RouterOutlet, RouterModule, NavigationEnd } from '@angular/router';
import { CommonModule } from '@angular/common';
import { filter } from 'rxjs/operators';
import { LoanService } from '../../../../core/services/loan.service';

@Component({
  selector: 'app-manager-dashboard',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterModule],
  templateUrl: './manager-dashboard.html',
  styleUrls: ['./manager-dashboard.css']
})
export class ManagerDashboardComponent implements OnInit {
  activeMenu: string = 'dashboard';
  customerId: string = '';

  constructor(
    private router: Router,
    private loanService: LoanService
  ) {}

  ngOnInit() {
    this.updateActiveMenu(this.router.url);

    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe((event: any) => {
      this.updateActiveMenu(event.url);
    });
  }

  private updateActiveMenu(url: string) {
    if (url.includes('/accounts')) {
      this.activeMenu = 'accounts';
    } else if (url.includes('/credit-card')) {
      this.activeMenu = 'credit-cards';
    } else if (url.includes('/loans')) {
      this.activeMenu = 'loans';
    } else if (url === '/manager-dashboard') {
      // Keep 'accounts' as active if we just navigated to the base dashboard 
      // from the Accounts button, OR default to dashboard.
      // To fix your glitch, we ensure clicking "Accounts" stays on "Accounts"
      if (this.activeMenu !== 'accounts') {
        this.activeMenu = 'dashboard';
      }
    }
  }

  /**
   * FIX: This now navigates to a neutral state but sets the menu correctly
   */
  resetToAccounts() {
    this.activeMenu = 'accounts';
    this.customerId = ''; 
    // Navigate to the dashboard base to clear any previous Loan/Credit components
    this.router.navigate(['/manager-dashboard']).then(() => {
      // Force the menu to stay 'accounts' so the search bar shows up
      this.activeMenu = 'accounts';
    });
  }

  navigateToAccounts(userId: string) {
    const cleanId = userId?.trim();
    if (!cleanId) {
      alert('Please enter Customer ID');
      return;
    }
    this.customerId = cleanId;
    this.activeMenu = 'accounts';
    this.router.navigate(['/manager-dashboard/accounts', cleanId]);
  }

  goToCreditCardManager() {
    this.activeMenu = 'credit-cards';
    this.router.navigate(['/manager-dashboard/credit-card']);
  }

  loadPending() {
    this.activeMenu = 'loans';
    this.router.navigate(['/manager-dashboard/loans/pending']);
  }

  logout(): void {
    if (confirm('Are you sure you want to logout?')) {
      sessionStorage.clear();
      this.router.navigate(['/login']);
    }
  }

  goToDashboard() {
    this.activeMenu = 'dashboard';
    this.router.navigate(['/manager-dashboard']);
  }
}