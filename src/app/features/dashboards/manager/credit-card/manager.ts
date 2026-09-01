import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CreditCardService } from '../../../../core/services/credit-card.service';

@Component({
  selector: 'app-manager-credit-card',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './manager.html',
  styleUrl: './manager.css'
})
export class ManagerCreditCardComponent implements OnInit {

  // =====================================================
  // DATA
  // =====================================================

  pendingCards: any[] = [];

  result: any = null;

  loading = false;

  actionLoading = false;

  errorMessage = '';


  constructor(
    private service: CreditCardService,
    private cdr: ChangeDetectorRef
  ) {}


  // =====================================================
  // INITIAL LOAD
  // =====================================================

  ngOnInit(): void {
    this.loadPendingCards();
  }


  // =====================================================
  // FETCH PENDING CREDIT CARDS
  // =====================================================

  loadPendingCards(): void {

    // Prevent duplicate API calls
    if (this.loading) {
      return;
    }

    this.loading = true;
    this.errorMessage = '';

    this.service.getPendingCards().subscribe({

      next: (response: any[]) => {

        console.log(
          'Pending Credit Cards:',
          response
        );

        // Directly assign API response
        this.pendingCards = response || [];

        this.loading = false;

        this.cdr.detectChanges();
      },

      error: (error) => {

        console.error(
          'Failed to fetch pending credit cards:',
          error
        );

        this.pendingCards = [];

        this.loading = false;

        this.errorMessage =
          'Unable to load pending credit cards.';

        this.cdr.detectChanges();
      }

    });
  }


  // =====================================================
  // APPROVE CARD
  // =====================================================

  approve(card: any): void {

    const cardId = this.getCardId(card);

    if (!cardId) {

      alert('Invalid Card ID');

      return;
    }


    if (this.actionLoading) {
      return;
    }


    this.actionLoading = true;


    this.service.approveCard(cardId).subscribe({

      next: (response) => {

        console.log(
          'Approve response:',
          response
        );

        this.result = response;


        // Remove card immediately from pending list
        this.removeFromPendingList(cardId);


        alert('Card Approved ✅');

        this.actionLoading = false;

        this.cdr.detectChanges();
      },

      error: (error) => {

        console.error(
          'Approval failed:',
          error
        );

        alert(
          error?.error?.message ||
          'Approval failed ❌'
        );

        this.actionLoading = false;

        this.cdr.detectChanges();
      }

    });
  }


  // =====================================================
  // REJECT CARD
  // =====================================================

  reject(card: any): void {

    const cardId = this.getCardId(card);

    if (!cardId) {

      alert('Invalid Card ID');

      return;
    }


    if (this.actionLoading) {
      return;
    }


    this.actionLoading = true;


    this.service.rejectCard(cardId).subscribe({

      next: (response) => {

        console.log(
          'Reject response:',
          response
        );

        this.result = response;


        // Remove immediately from pending list
        this.removeFromPendingList(cardId);


        alert('Card Rejected ❌');

        this.actionLoading = false;

        this.cdr.detectChanges();
      },

      error: (error) => {

        console.error(
          'Rejection failed:',
          error
        );

        alert(
          error?.error?.message ||
          'Rejection failed ❌'
        );

        this.actionLoading = false;

        this.cdr.detectChanges();
      }

    });
  }


  // =====================================================
  // GET CARD ID
  // =====================================================

  private getCardId(card: any): number | null {

    if (!card) {
      return null;
    }

    // Supports both possible backend property names
    const id =
      card.id ??
      card.cardId;

    if (
      id === null ||
      id === undefined ||
      id === ''
    ) {
      return null;
    }

    return Number(id);
  }


  // =====================================================
  // REMOVE APPROVED/REJECTED CARD FROM LIST
  // =====================================================

  private removeFromPendingList(
    cardId: number
  ): void {

    this.pendingCards =
      this.pendingCards.filter(card => {

        const id =
          card.id ??
          card.cardId;

        return Number(id) !== cardId;

      });
  }


  // =====================================================
  // RETRY
  // =====================================================

  retry(): void {

    this.loadPendingCards();

  }

}