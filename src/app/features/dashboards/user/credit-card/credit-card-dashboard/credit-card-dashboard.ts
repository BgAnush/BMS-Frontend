// credit-card-dashboard.component.ts

import {
  Component,
  OnInit,
  ChangeDetectorRef
} from '@angular/core';

import { CommonModule } from '@angular/common';

import {
  Router,
  RouterModule
} from '@angular/router';

import { FormsModule } from '@angular/forms';

import { CreditCardService }
from '../../../../../core/services/credit-card.service';

@Component({
  selector: 'app-credit-card-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterModule
  ],
  templateUrl: './credit-card-dashboard.html',
  styleUrl: './credit-card-dashboard.css'
})
export class CreditCardDashboardComponent
implements OnInit {

  // ============================
  // DATA
  // ============================

  cards: any[] = [];

  bill: any = null;

  loading = false;

  // ============================
  // EMPTY STATE
  // ============================

  noCardsFound = false;

  // ============================
  // PIN
  // ============================

  pinCardNumber: string = '';

  pin: string = '';

  confirmPin: string = '';

  // ============================
  // UI
  // ============================

  sidebarCollapsed = false;

  activeSection: string = 'cards';

  // ============================
  // CARD LIMIT
  // ============================

  cardCount: number = 0;

  maxCards: number = 2;

  isCardLimitReached: boolean = false;

  // ============================
  // PAYMENT
  // ============================

  paymentType:
    'TOTAL' |
    'MINIMUM' |
    'CUSTOM'
    = 'TOTAL';

  payAmount: number = 0;

  // ============================
  // CARD TYPE
  // ============================

  cardType: string = 'SILVER';

  // ============================
  // TOAST
  // ============================

  toastMessage: string = '';

  toastType:
    'success' |
    'error' |
    'info'
    = 'info';

  toastTimeout: any;

  constructor(
    private service: CreditCardService,
    private cdr: ChangeDetectorRef,
    private router: Router
  ) {}

  // ============================
  // INIT
  // ============================

  ngOnInit(): void {

    this.loadData();
  }

  // ============================
  // LOAD DATA
  // ============================

  loadData(): void {

    this.loading = true;

    // ============================
    // LOAD CARDS
    // ============================

    this.service.getCards().subscribe({

      next: (res: any[]) => {

        // ============================
        // NO CARDS
        // ============================

        if (!res || res.length === 0) {

          this.cards = [];

          this.noCardsFound = true;

          this.cardCount = 0;

          this.isCardLimitReached = false;

          this.showToast(
            'No credit cards found. Apply for a new card.',
            'info'
          );

        } else {

          // ============================
          // CARDS FOUND
          // ============================

          this.noCardsFound = false;

          this.cards = res.map((card: any) => ({
            ...card,
            showNumber: false
          }));

          this.cardCount = this.cards.length;

          this.isCardLimitReached =
            this.cardCount >= this.maxCards;
        }

        this.cdr.detectChanges();
      },

      error: (err) => {

        console.error(
          'Failed to load cards',
          err
        );

        // ============================
        // FALLBACK
        // ============================

        this.cards = [];

        this.noCardsFound = true;

        this.cardCount = 0;

        this.isCardLimitReached = false;

        this.showToast(
          'Unable to load cards. Apply for a credit card.',
          'error'
        );

        this.loading = false;

        this.cdr.detectChanges();
      }
    });

    // ============================
    // LOAD BILL
    // ============================

    this.service.getBill().subscribe({

      next: (res: any) => {

        // ============================
        // BILL FOUND
        // ============================

        this.bill = {
          ...res,

          minimumDue:
            this.calculateMinimumDue(
              res.totalDue
            )
        };

        this.bill.remainingDue =
          this.bill.totalDue;

        this.paymentType = 'TOTAL';

        this.payAmount =
          this.bill?.totalDue || 0;

        this.loading = false;

        this.cdr.detectChanges();
      },

      error: (err) => {

        console.error(
          'Failed to load bill',
          err
        );

        // ============================
        // BILL FALLBACK
        // ============================

        this.bill = null;

        this.payAmount = 0;

        this.loading = false;

        this.showToast(
          'No billing information available.',
          'info'
        );

        this.cdr.detectChanges();
      }
    });
  }

  // ============================
  // MINIMUM DUE
  // ============================

  calculateMinimumDue(
    totalDue: number
  ): number {

    if (totalDue <= 0) {
      return 0;
    }

    if (totalDue <= 1000) {
      return totalDue;
    }

    const minimumDue =
      Math.ceil(totalDue * 0.25);

    return Math.max(minimumDue, 100);
  }

  // ============================
  // PAYMENT TYPE
  // ============================

  selectPayment(
    type: 'TOTAL' | 'MINIMUM' | 'CUSTOM'
  ): void {

    this.paymentType = type;

    if (!this.bill) {
      return;
    }

    if (type === 'TOTAL') {

      this.payAmount =
        this.bill.totalDue;

    } else if (
      type === 'MINIMUM'
    ) {

      this.payAmount =
        this.bill.minimumDue;

    } else {

      this.payAmount = 0;
    }
  }

  // ============================
  // PAY BILL
  // ============================

  payCreditCardBill(): void {

    if (
      !this.payAmount ||
      this.payAmount <= 0
    ) {

      this.showToast(
        'Please enter valid amount',
        'error'
      );

      return;
    }

    if (
      this.payAmount >
      this.bill.remainingDue
    ) {

      this.showToast(
        `Amount exceeds remaining due ₹${this.bill.remainingDue}`,
        'error'
      );

      return;
    }

    this.loading = true;

    this.service
      .payBill(this.payAmount)
      .subscribe({

        next: (res: any) => {

          this.showToast(
            `Payment successful! Paid ₹${res.paidAmount}`,
            'success'
          );

          this.loadData();

          this.loading = false;

          this.cdr.detectChanges();
        },

        error: () => {

          this.showToast(
            'Payment failed',
            'error'
          );

          this.loading = false;

          this.cdr.detectChanges();
        }
      });
  }

  // ============================
  // SET PIN
  // ============================

  setCardPin(): void {

    if (!this.pinCardNumber) {

      this.showToast(
        'Please select a card',
        'error'
      );

      return;
    }

    if (
      !this.pin ||
      !this.confirmPin
    ) {

      this.showToast(
        'Enter PIN and confirmation',
        'error'
      );

      return;
    }

    if (
      this.pin.length !== 4 ||
      !/^\d+$/.test(this.pin)
    ) {

      this.showToast(
        'PIN must be 4 digits',
        'error'
      );

      return;
    }

    if (
      this.pin !== this.confirmPin
    ) {

      this.showToast(
        'PINs do not match',
        'error'
      );

      return;
    }

    this.loading = true;

    this.service.setPin(
      this.pinCardNumber,
      {
        pin: this.pin,
        confirmPin: this.confirmPin
      }
    ).subscribe({

      next: () => {

        this.showToast(
          'PIN set successfully!',
          'success'
        );

        this.pinCardNumber = '';

        this.pin = '';

        this.confirmPin = '';

        this.loading = false;
      },

      error: () => {

        this.showToast(
          'Failed to set PIN',
          'error'
        );

        this.loading = false;
      }
    });
  }

  // ============================
  // REQUEST CARD
  // ============================

  requestNewCard(): void {

    if (
      this.isCardLimitReached
    ) {

      this.showToast(
        `Maximum ${this.maxCards} cards allowed`,
        'error'
      );

      return;
    }

    this.loading = true;

    this.service
      .requestCard(this.cardType)
      .subscribe({

        next: (res: any) => {

          this.showToast(
            `Card requested successfully! Card No: ${res.cardNumber}`,
            'success'
          );

          this.noCardsFound = false;

          this.loadData();

          this.loading = false;
        },

        error: () => {

          this.showToast(
            'Card request failed',
            'error'
          );

          this.loading = false;
        }
      });
  }

  // ============================
  // TOAST
  // ============================

  showToast(
    message: string,
    type: 'success' | 'error' | 'info'
  ): void {

    this.toastMessage = message;

    this.toastType = type;

    if (this.toastTimeout) {
      clearTimeout(this.toastTimeout);
    }

    this.toastTimeout =
      setTimeout(() => {

        this.closeToast();

      }, 3000);
  }

  closeToast(): void {

    this.toastMessage = '';

    if (this.toastTimeout) {
      clearTimeout(this.toastTimeout);
    }
  }

  // ============================
  // UI HELPERS
  // ============================

  toggleSidebar(): void {

    this.sidebarCollapsed =
      !this.sidebarCollapsed;
  }

  showSection(
    section: string
  ): void {

    this.activeSection = section;
  }

  goToTransactions(): void {

    this.router.navigate([
      '/user/credit-card/transaction'
    ]);
  }

  // ============================
  // CARD HELPERS
  // ============================

  maskCardNumber(
    cardNumber: string
  ): string {

    if (!cardNumber) {
      return '•••• •••• •••• ••••';
    }

    const str =
      String(cardNumber);

    const lastFour =
      str.slice(-4);

    return (
      '•••• •••• •••• ' +
      lastFour
    );
  }

  formatExpiry(
    dateStr: string
  ): string {

    if (!dateStr) {
      return '';
    }

    const date =
      new Date(dateStr);

    const month =
      String(
        date.getMonth() + 1
      ).padStart(2, '0');

    const year =
      String(
        date.getFullYear()
      ).slice(-2);

    return `${month}/${year}`;
  }

  toggleCardNumber(
    card: any
  ): void {

    card.showNumber =
      !card.showNumber;
  }
}