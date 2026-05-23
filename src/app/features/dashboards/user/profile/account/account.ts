import {
  Component,
  OnInit,
  ChangeDetectorRef
} from '@angular/core';

import { CommonModule } from '@angular/common';

import { UserService } from '../../../../../core/services/user.service';

import {
  NavigationEnd,
  Router,
  RouterModule
} from '@angular/router';

import { filter } from 'rxjs/operators';

@Component({
  selector: 'app-account',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './account.html',
  styleUrls: ['./account.css']
})
export class AccountComponent implements OnInit {

  // =========================
  // DATA
  // =========================
  account: any = null;

  loading = true;

  errorMsg = '';

  showCardNumber = false;

  // =========================
  // FALLBACK
  // =========================
  accountNotFound = false;

  // =========================
  // CONSTRUCTOR
  // =========================
  constructor(
    private service: UserService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {

    // Reload account on route navigation
    this.router.events
      .pipe(
        filter(event => event instanceof NavigationEnd)
      )
      .subscribe(() => {
        this.loadAccount();
      });
  }

  // =========================
  // INIT
  // =========================
  ngOnInit(): void {
    this.loadAccount();
  }

  // =========================
  // COPY ACCOUNT NUMBER
  // =========================
  copyToClipboard(text: string): void {

    if (!text) return;

    navigator.clipboard.writeText(text)
      .then(() => {
        console.log('Copied to clipboard');
      })
      .catch(err => {
        console.error('Copy failed:', err);
      });
  }

  // =========================
  // SHOW/HIDE CARD
  // =========================
  toggleCardNumber(): void {
    this.showCardNumber = !this.showCardNumber;
  }

  // =========================
  // MASKED CARD NUMBER
  // =========================
  get maskedCardNumber(): string {

    const cardNumber = this.account?.cardNumber;

    if (!cardNumber || cardNumber === 'Not available') {
      return '•••• •••• •••• ••••';
    }

    const str = String(cardNumber)
      .replace(/\s+/g, '');

    const lastFour = str.slice(-4);

    return `•••• •••• •••• ${lastFour}`;
  }

  // =========================
  // LOAD ACCOUNT
  // =========================
  loadAccount(): void {

    this.loading = true;

    this.errorMsg = '';

    this.accountNotFound = false;

    this.cdr.detectChanges();

    this.service.getMyAccount().subscribe({

      // =====================
      // SUCCESS
      // =====================
      next: (data) => {

        console.log('ACCOUNT DATA RECEIVED:', data);

        // No account found
        if (
          !data ||
          Object.keys(data).length === 0 ||
          !data.accountNumber
        ) {

          this.account = null;

          this.accountNotFound = true;

          this.errorMsg =
            'No bank account found. Please contact admin to create your account.';

          this.loading = false;

          this.cdr.detectChanges();

          return;
        }

        // Account found
        this.account = { ...data };

        this.loading = false;

        this.accountNotFound = false;

        this.cdr.detectChanges();
      },

      // =====================
      // ERROR
      // =====================
      error: (err) => {

        console.error('Account Fetch Error:', err);

        this.loading = false;

        // Account not found
        if (
          err.status === 404 ||
          err.status === 400
        ) {

          this.accountNotFound = true;

          this.errorMsg =
            'No bank account found. Please contact admin to create your account.';
        }

        // Generic error
        else {

          this.errorMsg =
            'Failed to load account details';
        }

        this.cdr.detectChanges();
      }
    });
  }
}