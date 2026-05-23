import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CreditCardService } from '../../../../core/services/credit-card.service';

@Component({
  selector: 'app-manager-credit-card',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './manager.html',
  styleUrl:'./manager.css'
})
export class ManagerCreditCardComponent {

  cardId: number | null = null;
  result: any;

  constructor(private service: CreditCardService) {}

  // ✅ APPROVE
  approve() {

    if (!this.cardId) {
      alert('Enter Card ID');
      return;
    }

    this.service.approveCard(this.cardId).subscribe({
      next: (res) => {
        this.result = res;
        alert('Card Approved ✅');
      },
      error: () => {
        alert('Approval failed ❌');
      }
    });
  }

  // ❌ REJECT
  reject() {

    if (!this.cardId) {
      alert('Enter Card ID');
      return;
    }

    this.service.rejectCard(this.cardId).subscribe({
      next: (res) => {
        this.result = res;
        alert('Card Rejected ❌');
      },
      error: () => {
        alert('Rejection failed ❌');
      }
    });
  }
}