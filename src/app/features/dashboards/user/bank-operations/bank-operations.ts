import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TransactionService } from '../../../../core/services/transaction.service';
import { ToastService } from '../../../../shared/toast/toast.service';

@Component({
  selector: 'app-bank-operations',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './bank-operations.html',
  styleUrls: ['./bank-operations.css']
})
export class BankOperationsComponent {

  // ✅ Use string instead of number (important)
  depositAmount: string = '0';
  withdrawAmount: string = '0';
  transferAmount: string = '0';
  targetAccount: string = '0';

  isProcessing: boolean = false;

  constructor(
    private transactionService: TransactionService,
    private toast: ToastService
  ) {}

  // ✅ Deposit
  deposit() {
    if (this.isProcessing) return;

    const amount = Number(this.depositAmount);

    if (!amount || amount <= 0) {
      this.toast.show('Please enter a valid deposit amount ⚠️', 'error');
      return;
    }

    this.isProcessing = true;

    this.transactionService.deposit(amount).subscribe({
      next: () => {
        this.toast.show('Deposit Successful 💰', 'success');
        this.resetFields('deposit');
      },
      error: () => {
        this.toast.show('Deposit Failed ❌', 'error');
        this.isProcessing = false;
      }
    });
  }

  // ✅ Withdraw
  withdraw() {
    if (this.isProcessing) return;

    const amount = Number(this.withdrawAmount);

    if (!amount || amount <= 0) {
      this.toast.show('Please enter a valid withdrawal amount ⚠️', 'error');
      return;
    }

    this.isProcessing = true;

    this.transactionService.withdraw(amount).subscribe({
      next: () => {
        this.toast.show('Withdraw Successful 💸', 'success');
        this.resetFields('withdraw');
      },
      error: () => {
        this.toast.show('Withdraw Failed ❌', 'error');
        this.isProcessing = false;
      }
    });
  }

  // ✅ Transfer
  transfer() {
    if (this.isProcessing) return;

    const amount = Number(this.transferAmount);

    if (!this.targetAccount.trim()) {
      this.toast.show('Please enter a target account number ⚠️', 'error');
      return;
    }

    if (!amount || amount <= 0) {
      this.toast.show('Please enter a valid transfer amount ⚠️', 'error');
      return;
    }

    this.isProcessing = true;

    this.transactionService.transfer(this.targetAccount, amount).subscribe({
      next: () => {
        this.toast.show('Transfer Successful 🔁', 'success');
        this.resetFields('transfer');
      },
      error: () => {
        this.toast.show('Transfer Failed ❌', 'error');
        this.isProcessing = false;
      }
    });
  }

  // ✅ Reset fields properly
  private resetFields(type: 'deposit' | 'withdraw' | 'transfer') {

  if (type === 'deposit') {
    this.depositAmount = '0';
  }

  if (type === 'withdraw') {
    this.withdrawAmount = '0';
  }

  if (type === 'transfer') {
    this.targetAccount = '';
    this.transferAmount = '0';
  }

  this.isProcessing = false;
}
}