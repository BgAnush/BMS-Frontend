import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { CreditCardAdminComponent, Transaction } from './credit-card-admin';
import { CreditCardService } from '../../../../core/services/credit-card.service';
import { ToastService } from '../../../../shared/toast/toast.service';
import { of, throwError, Subject } from 'rxjs';
import { FormsModule } from '@angular/forms';
import { ChangeDetectorRef } from '@angular/core';

describe('CreditCardAdminComponent', () => {
  let component: CreditCardAdminComponent;
  let fixture: ComponentFixture<CreditCardAdminComponent>;
  let cardServiceSpy: jasmine.SpyObj<CreditCardService>;
  let toastServiceSpy: jasmine.SpyObj<ToastService>;

  const mockTransactions: Transaction[] = [
    { id: 1, cardId: 101, amount: 500, type: 'PURCHASE', merchant: 'Amazon', status: 'COMPLETED', date: '2026-01-01' },
    { id: 2, cardId: 102, amount: 1500, type: 'PAYMENT', merchant: 'Self', status: 'PENDING', date: '2026-01-02' },
    { id: 3, cardId: 101, amount: 200, type: 'WITHDRAWAL', merchant: 'ATM', status: 'FAILED', date: '2026-01-03' }
  ];

  beforeEach(async () => {
    cardServiceSpy = jasmine.createSpyObj('CreditCardService', ['getAllTransactionsAdmin', 'blockCard', 'unblockCard']);
    toastServiceSpy = jasmine.createSpyObj('ToastService', ['show']);

    await TestBed.configureTestingModule({
      imports: [CreditCardAdminComponent, FormsModule],
      providers: [
        { provide: CreditCardService, useValue: cardServiceSpy },
        { provide: ToastService, useValue: toastServiceSpy },
        ChangeDetectorRef
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(CreditCardAdminComponent);
    component = fixture.componentInstance;
    
    // Default mock behavior
    cardServiceSpy.getAllTransactionsAdmin.and.returnValue(of(mockTransactions));
  });

  it('should create the component and load transactions', () => {
    fixture.detectChanges();
    expect(component).toBeTruthy();
    expect(cardServiceSpy.getAllTransactionsAdmin).toHaveBeenCalled();
    expect(component.allTransactions.length).toBe(3);
  });

  it('should filter transactions by Card ID', () => {
    fixture.detectChanges();
    component.searchCardId = '101';
    component.applyFilters();
    
    expect(component.filteredTransactions.length).toBe(2);
    expect(component.filteredTransactions.every(tx => tx.cardId === 101)).toBeTrue();
  });

  it('should filter by transaction type', () => {
    fixture.detectChanges();
    component.filterType = 'PAYMENT';
    component.applyFilters();
    
    expect(component.filteredTransactions.length).toBe(1);
    expect(component.filteredTransactions[0].type).toBe('PAYMENT');
  });

  it('should search by merchant name (case insensitive)', () => {
    fixture.detectChanges();
    component.searchTerm = 'ama';
    component.applyFilters();
    
    expect(component.filteredTransactions.length).toBe(1);
    expect(component.filteredTransactions[0].merchant).toBe('Amazon');
  });

  it('should reset all filters to default', () => {
    fixture.detectChanges();
    component.filterType = 'PURCHASE';
    component.searchCardId = '999';
    component.resetFilters();

    expect(component.filterType).toBe('ALL');
    expect(component.searchCardId).toBe('');
    expect(component.filteredTransactions.length).toBe(3);
  });


  it('should sort transactions by amount in ascending order', () => {
    fixture.detectChanges();
    component.sortColumn = 'amount';
    component.sortDirection = 'asc';
    component.applyFilters();

    expect(component.filteredTransactions[0].amount).toBe(200);
    expect(component.filteredTransactions[2].amount).toBe(1500);
  });

  it('should calculate total pages correctly', () => {
    fixture.detectChanges();
    component.itemsPerPage = 2;
    // 3 total items / 2 per page = 2 pages
    expect(component.totalPages).toBe(2);
  });

  it('should successfully block a card', fakeAsync(() => {
    component.cardId = 101;
    cardServiceSpy.blockCard.and.returnValue(of({}));
    
    component.blockCard();
    tick();

    expect(cardServiceSpy.blockCard).toHaveBeenCalledWith(101);
    expect(toastServiceSpy.show).toHaveBeenCalledWith(jasmine.stringMatching(/successfully blocked/), 'success');
    expect(component.cardId).toBeNull();
  }));

  it('should show error toast if unblock card fails', fakeAsync(() => {
    component.cardId = 101;
    cardServiceSpy.unblockCard.and.returnValue(throwError(() => new Error('Server Error')));
    
    component.unblockCard();
    tick();

    expect(toastServiceSpy.show).toHaveBeenCalledWith(jasmine.stringMatching(/Failed to unblock/), 'error');
  }));

  it('should not call service if cardId is missing for block action', () => {
    component.cardId = null;
    component.blockCard();
    
    expect(cardServiceSpy.blockCard).not.toHaveBeenCalled();
    expect(toastServiceSpy.show).toHaveBeenCalledWith('Please enter a Card ID', 'warning');
  });


  it('should return correct CSS class for status badges', () => {
    expect(component.getStatusBadgeClass('COMPLETED')).toBe('status-completed');
    expect(component.getStatusBadgeClass('FAILED')).toBe('status-failed');
    expect(component.getStatusBadgeClass('NON_EXISTENT')).toBe('status-completed'); // default case
  });

  it('should return correct amount class', () => {
    expect(component.getAmountClass('PAYMENT')).toBe('amount-positive');
    expect(component.getAmountClass('PURCHASE')).toBe('amount-negative');
  });

  it('should unsubscribe from observables on destroy', () => {
    const destroySpy = spyOn(component['destroy$'], 'next');
    const completeSpy = spyOn(component['destroy$'], 'complete');
    
    component.ngOnDestroy();
    
    expect(destroySpy).toHaveBeenCalled();
    expect(completeSpy).toHaveBeenCalled();
  });
});