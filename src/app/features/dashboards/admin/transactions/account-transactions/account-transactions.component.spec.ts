import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { AccountTransactionsComponent, Transaction } from '../account-transactions/acount-transactions';
import { TransactionService } from '../../../../../core/services/transaction.service';
import { ToastService } from '../../../../../shared/toast/toast.service';
import { of, throwError } from 'rxjs';
import { FormsModule } from '@angular/forms';
import { ChangeDetectorRef } from '@angular/core';

describe('AccountTransactionsComponent', () => {
  let component: AccountTransactionsComponent;
  let fixture: ComponentFixture<AccountTransactionsComponent>;
  let transactionServiceSpy: jasmine.SpyObj<TransactionService>;
  let toastServiceSpy: jasmine.SpyObj<ToastService>;

  const mockTransactions: Transaction[] = [
    { id: 1, accountNumber: 'ACC12345678', amount: 1000, type: 'DEPOSIT', transactionDate: '2026-01-01T10:00:00' },
    { id: 2, accountNumber: 'ACC12345678', amount: 200, type: 'WITHDRAWAL', transactionDate: '2026-01-02T10:00:00' },
    { id: 3, accountNumber: 'ACC12345678', amount: 500, type: 'TRANSFER', transactionDate: '2025-12-30T10:00:00' }
  ];

  beforeEach(async () => {
    transactionServiceSpy = jasmine.createSpyObj('TransactionService', ['getTransactionsByAccount']);
    toastServiceSpy = jasmine.createSpyObj('ToastService', ['show']);

    await TestBed.configureTestingModule({
      imports: [AccountTransactionsComponent, FormsModule],
      providers: [
        { provide: TransactionService, useValue: transactionServiceSpy },
        { provide: ToastService, useValue: toastServiceSpy },
        ChangeDetectorRef
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(AccountTransactionsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });


  
  it('should show error for invalid account number format', () => {
    const input = { value: 'short' } as HTMLInputElement; // Too short (regex requires 8-20)
    component.search(input);
    expect(toastServiceSpy.show).toHaveBeenCalledWith(jasmine.stringMatching(/Invalid account number/), 'error');
  });

  it('should load transactions successfully for a valid account', () => {
    const input = { value: 'VALIDACC123' } as HTMLInputElement;
    transactionServiceSpy.getTransactionsByAccount.and.returnValue(of(mockTransactions));

    component.search(input);

    expect(component.loading).toBeFalse();
    expect(component.transactions.length).toBe(3);
    expect(toastServiceSpy.show).toHaveBeenCalledWith(jasmine.stringMatching(/Successfully loaded/), 'success');
  });


  it('should filter transactions by type', () => {
    component.transactions = [...mockTransactions];
    component.filterType = 'DEPOSIT';
    
    expect(component.filteredTransactions.length).toBe(1);
    expect(component.filteredTransactions[0].type).toBe('DEPOSIT');
  });

  it('should filter transactions by date range', () => {
    component.transactions = [...mockTransactions];
    component.dateRange.start = '2026-01-01';
    component.dateRange.end = '2026-01-31';

    // Should include the two Jan transactions, exclude the Dec one
    expect(component.filteredTransactions.length).toBe(2);
  });

  it('should sort transactions by amount in ascending order', () => {
    component.transactions = [...mockTransactions];
    component.sortColumn = 'amount';
    component.sortDirection = 'asc';

    expect(component.filteredTransactions[0].amount).toBe(200);
    expect(component.filteredTransactions[2].amount).toBe(1000);
  });

  it('should calculate total credit correctly (Deposits only)', () => {
    component.transactions = [...mockTransactions];
    expect(component.totalCredit).toBe(1000);
  });

  it('should calculate total debit correctly (Withdrawals/Transfers)', () => {
    component.transactions = [...mockTransactions];
    // 200 (Withdrawal) + 500 (Transfer)
    expect(component.totalDebit).toBe(700);
  });

  it('should calculate net balance correctly', () => {
    component.transactions = [...mockTransactions];
    expect(component.netBalance).toBe(300); // 1000 - 700
  });


  it('should return correct amount class', () => {
    expect(component.getAmountClass('DEPOSIT')).toBe('amount-positive');
    expect(component.getAmountClass('WITHDRAWAL')).toBe('amount-negative');
  });

  it('should format amount with currency and prefix', () => {
    const result = component.formatAmount(500, 'DEPOSIT');
    // Regex for Rupee symbol and spacing variations
    expect(result).toMatch(/\+.*500\.00/);
  });

  it('should clear all data on clearSearch', () => {
    component.accountNumber = 'TESTACC';
    component.transactions = [...mockTransactions];
    component.clearSearch();

    expect(component.accountNumber).toBe('');
    expect(component.transactions.length).toBe(0);
    expect(component.searchPerformed).toBeFalse();
  });

  

  it('should trigger CSV download if data exists', () => {
    component.transactions = [...mockTransactions];
    component.accountNumber = 'ACC123';
    
    const linkSpy = jasmine.createSpyObj('a', ['click', 'setAttribute']);
    spyOn(document, 'createElement').and.returnValue(linkSpy);
    spyOn(URL, 'createObjectURL').and.returnValue('blob-url');
    spyOn(document.body, 'appendChild');
    spyOn(document.body, 'removeChild');

    component.exportToCSV();

    expect(linkSpy.click).toHaveBeenCalled();
    expect(toastServiceSpy.show).toHaveBeenCalledWith(jasmine.stringMatching(/Exported 3 transactions/), 'success');
  });
});