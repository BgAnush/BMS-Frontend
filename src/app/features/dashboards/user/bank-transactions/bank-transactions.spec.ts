import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BankTransactions } from './bank-transactions';
import { TransactionService } from '../../../../core/services/transaction.service';
import { of, throwError } from 'rxjs';
import { provideRouter } from '@angular/router';

describe('BankTransactions', () => {
  let component: BankTransactions;
  let fixture: ComponentFixture<BankTransactions>;
  let transactionServiceSpy: jasmine.SpyObj<TransactionService>;

  const mockTransactions = [
    { id: 1, type: 'CREDIT - TRANSFER', accountNumber: '123', targetAccountNumber: '456', transactionDate: '2024-01-01' },
    { id: 2, type: 'DEBIT - WITHDRAW', accountNumber: '123', targetAccountNumber: '', transactionDate: '2024-01-02' },
    { id: 3, type: 'DEPOSIT', accountNumber: '789', targetAccountNumber: '', transactionDate: '2024-01-03' }
  ];

  beforeEach(async () => {
    transactionServiceSpy = jasmine.createSpyObj('TransactionService', ['getMyTransactions']);

    await TestBed.configureTestingModule({
      imports: [BankTransactions],
      providers: [
        provideRouter([]),
        { provide: TransactionService, useValue: transactionServiceSpy }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(BankTransactions);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    transactionServiceSpy.getMyTransactions.and.returnValue(of([]));
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  // =========================
  // DATA LOADING TESTS
  // =========================

  it('should load and format transactions on init', () => {
    transactionServiceSpy.getMyTransactions.and.returnValue(of(mockTransactions));

    fixture.detectChanges(); // Triggers ngOnInit

    expect(component.transactions.length).toBe(3);
    // Verify sorting (Newest first based on timeValue)
    expect(component.transactions[0].id).toBe(3); 
    // Verify parsing logic
    expect(component.transactions[1].direction).toBe('DEBIT');
    expect(component.transactions[1].baseType).toBe('WITHDRAW');
    expect(component.loading).toBeFalse();
  });

  it('should handle API errors gracefully', () => {
    transactionServiceSpy.getMyTransactions.and.returnValue(throwError(() => new Error('API Fail')));

    fixture.detectChanges();

    expect(component.errorMessage).toBe('No Transactions made');
    expect(component.loading).toBeFalse();
  });

  // =========================
  // FILTERING TESTS
  // =========================

  it('should filter transactions by base type (DEPOSIT)', () => {
    transactionServiceSpy.getMyTransactions.and.returnValue(of(mockTransactions));
    fixture.detectChanges();

    component.filters.type = 'DEPOSIT';
    component.applyFilters();

    expect(component.filteredTransactions.length).toBe(1);
    expect(component.filteredTransactions[0].baseType).toBe('DEPOSIT');
  });

  it('should filter transactions by direction (CREDIT)', () => {
    transactionServiceSpy.getMyTransactions.and.returnValue(of(mockTransactions));
    fixture.detectChanges();

    component.filters.direction = 'CREDIT';
    component.applyFilters();

    expect(component.filteredTransactions.length).toBe(1);
    expect(component.filteredTransactions[0].direction).toBe('CREDIT');
  });

  it('should filter by search term (account numbers)', () => {
    transactionServiceSpy.getMyTransactions.and.returnValue(of(mockTransactions));
    fixture.detectChanges();

    component.filters.searchTerm = '789';
    component.applyFilters();

    expect(component.filteredTransactions.length).toBe(1);
    expect(component.filteredTransactions[0].accountNumber).toBe('789');
  });

  it('should clear all filters', () => {
    transactionServiceSpy.getMyTransactions.and.returnValue(of(mockTransactions));
    fixture.detectChanges();

    component.filters = { type: 'WITHDRAW', direction: 'DEBIT', searchTerm: '123' };
    component.clearFilters();

    expect(component.filters.type).toBe('');
    expect(component.filteredTransactions.length).toBe(3);
  });

  // =========================
  // HELPER METHOD TESTS
  // =========================

  it('should return correct badge classes', () => {
    expect(component.getBadgeClass('DEPOSIT')).toBe('badge-deposit');
    expect(component.getBadgeClass('WITHDRAW')).toBe('badge-withdraw');
    expect(component.getBadgeClass('TRANSFER')).toBe('badge-transfer');
    expect(component.getBadgeClass('UNKNOWN')).toBe('badge-default');
  });

  it('should track by transaction ID', () => {
    const result = component.trackByTransactionId(0, { id: 99 });
    expect(result).toBe(99);
  });
});