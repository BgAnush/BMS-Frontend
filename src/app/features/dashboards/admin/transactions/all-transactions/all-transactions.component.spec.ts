import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { AllTransactionsComponent, Transaction } from './all-transactions';
import { TransactionService } from '../../../../../core/services/transaction.service';
import { ToastService } from '../../../../../shared/toast/toast.service';
import { of, throwError } from 'rxjs';
import { FormsModule } from '@angular/forms';
import { ChangeDetectorRef } from '@angular/core';

describe('AllTransactionsComponent', () => {
  let component: AllTransactionsComponent;
  let fixture: ComponentFixture<AllTransactionsComponent>;
  let transactionServiceSpy: jasmine.SpyObj<TransactionService>;
  let toastServiceSpy: jasmine.SpyObj<ToastService>;

  const mockTransactions: Transaction[] = [
    { id: 'TX1', accountNumber: 'ACC101', amount: 1000, type: 'DEPOSIT', transactionDate: '2026-05-01T10:00:00', status: 'COMPLETED' },
    { id: 'TX2', accountNumber: 'ACC102', amount: 500, type: 'WITHDRAWAL', transactionDate: '2026-05-02T10:00:00', status: 'PENDING' },
    { id: 'TX3', accountNumber: 'ACC101', amount: 200, type: 'PAYMENT', transactionDate: '2026-04-20T10:00:00', status: 'FAILED' }
  ];

  beforeEach(async () => {
    transactionServiceSpy = jasmine.createSpyObj('TransactionService', ['getAllTransactions']);
    toastServiceSpy = jasmine.createSpyObj('ToastService', ['show']);

    await TestBed.configureTestingModule({
      imports: [AllTransactionsComponent, FormsModule],
      providers: [
        { provide: TransactionService, useValue: transactionServiceSpy },
        { provide: ToastService, useValue: toastServiceSpy },
        ChangeDetectorRef
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(AllTransactionsComponent);
    component = fixture.componentInstance;
  });

  it('should load transactions and update statistics on init', () => {
    transactionServiceSpy.getAllTransactions.and.returnValue(of(mockTransactions));
    
    fixture.detectChanges(); // ngOnInit

    expect(component.transactions.length).toBe(3);
    expect(component.totalTransactions).toBe(3);
    expect(component.totalAmount).toBe(1700);
    expect(toastServiceSpy.show).toHaveBeenCalledWith(jasmine.stringMatching(/Loaded 3/), 'success', 3000);
  });


  it('should filter by search term (Account Number)', () => {
    component.transactions = [...mockTransactions];
    component.searchTerm = 'ACC102';
    component.applyFilters();

    expect(component.filteredTransactions.length).toBe(1);
    expect(component.filteredTransactions[0].id).toBe('TX2');
  });

  it('should filter by status', () => {
    component.transactions = [...mockTransactions];
    component.filterStatus = 'PENDING';
    component.applyFilters();

    expect(component.filteredTransactions.length).toBe(1);
    expect(component.filteredTransactions[0].status).toBe('PENDING');
  });

  it('should filter by transaction type', () => {
    component.transactions = [...mockTransactions];
    component.filterType = 'PAYMENT';
    component.applyFilters();

    expect(component.filteredTransactions.length).toBe(1);
    expect(component.filteredTransactions[0].type).toBe('PAYMENT');
  });


  it('should correctly calculate credit vs debit totals', () => {
    component.transactions = [...mockTransactions];
    component.applyFilters();

    // DEPOSIT: 1000
    expect(component.totalCredit).toBe(1000);
    // WITHDRAWAL (500) + PAYMENT (200): 700
    expect(component.totalDebit).toBe(700);
    expect(component.averageTransaction).toBe(1700 / 3);
  });
  it('should sort by amount in ascending order', () => {
    component.transactions = [...mockTransactions];
    component.sortColumn = 'amount';
    component.sortDirection = 'asc';
    component.applyFilters();

    expect(component.filteredTransactions[0].amount).toBe(200);
    expect(component.filteredTransactions[2].amount).toBe(1000);
  });

  

  it('should return correct badge class for status', () => {
    expect(component.getStatusBadgeClass('COMPLETED')).toBe('status-completed');
    expect(component.getStatusBadgeClass('PENDING')).toBe('status-pending');
    expect(component.getStatusBadgeClass('FAILED')).toBe('status-failed');
    expect(component.getStatusBadgeClass()).toBe('status-completed'); // default case
  });

  it('should trigger CSV export', () => {
    component.filteredTransactions = [mockTransactions[0]];
    const linkSpy = jasmine.createSpyObj('a', ['click', 'setAttribute']);
    spyOn(document, 'createElement').and.returnValue(linkSpy);
    spyOn(URL, 'createObjectURL').and.returnValue('mock-url');
    spyOn(document.body, 'appendChild');
    spyOn(document.body, 'removeChild');

    component.exportToCSV();

    expect(document.createElement).toHaveBeenCalledWith('a');
    expect(linkSpy.click).toHaveBeenCalled();
    expect(toastServiceSpy.show).toHaveBeenCalledWith(jasmine.stringMatching(/Exported 1/), 'success', 3000);
  });

  it('should handle error when API fails', () => {
    transactionServiceSpy.getAllTransactions.and.returnValue(throwError(() => new Error('Server Error')));
    
    component.loadTransactions();

    expect(component.transactions.length).toBe(0);
    expect(toastServiceSpy.show).toHaveBeenCalledWith(jasmine.stringMatching(/Failed to load/), 'error', 5000);
  });
});