import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { CreditCardTransactionComponent } from './credit-card-transaction';
import { CreditCardService } from '../../../../../core/services/credit-card.service';
import { ToastService } from '../../../../../shared/toast/toast.service';
import { provideRouter } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { of, throwError, Subscription } from 'rxjs';
import { ChangeDetectorRef } from '@angular/core';

describe('CreditCardTransactionComponent', () => {
  let component: CreditCardTransactionComponent;
  let fixture: ComponentFixture<CreditCardTransactionComponent>;
  let cardServiceSpy: jasmine.SpyObj<CreditCardService>;
  let toastServiceSpy: jasmine.SpyObj<ToastService>;

  const mockTransactions = [
    { id: 1, amount: 500, type: 'PURCHASE', merchant: 'Shoes', status: 'SUCCESS', date: '2026-05-08' },
    { id: 2, amount: 1500, type: 'PAYMENT', merchant: 'Bill', status: 'SUCCESS', date: '2026-05-09' }
  ];

  beforeEach(async () => {
    cardServiceSpy = jasmine.createSpyObj('CreditCardService', ['getTransactions', 'makeTransaction']);
    toastServiceSpy = jasmine.createSpyObj('ToastService', ['show']);

    await TestBed.configureTestingModule({
      imports: [CreditCardTransactionComponent, FormsModule],
      providers: [
        { provide: CreditCardService, useValue: cardServiceSpy },
        { provide: ToastService, useValue: toastServiceSpy },
        provideRouter([]),
        ChangeDetectorRef
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(CreditCardTransactionComponent);
    component = fixture.componentInstance;
    
    // Default mock setup
    cardServiceSpy.getTransactions.and.returnValue(of(mockTransactions));
  });

  it('should create component', () => {
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  // =========================
  // INITIALIZATION & DATA LOAD
  // =========================

  it('should load transactions on init', () => {
    fixture.detectChanges(); // triggers ngOnInit
    expect(cardServiceSpy.getTransactions).toHaveBeenCalled();
    expect(component.transactions.length).toBe(2);
  });

  it('should handle load transactions error', () => {
    cardServiceSpy.getTransactions.and.returnValue(throwError(() => new Error('Error')));
    fixture.detectChanges();
    expect(toastServiceSpy.show).toHaveBeenCalledWith('Failed to load transactions', 'error');
  });

  // =========================
  // VALIDATION TESTS
  // =========================

  it('should fail validation when card number is empty', () => {
    component.form.cardNumber = '';
    const isValid = component.validateForm();
    expect(isValid).toBeFalse();
    expect(toastServiceSpy.show).toHaveBeenCalledWith('Please enter card number', 'error');
  });

  it('should fail validation when PIN is invalid', () => {
    component.form.cardNumber = '1234123412341234';
    component.form.pin = '12'; // Too short
    const isValid = component.validateForm();
    expect(isValid).toBeFalse();
    expect(toastServiceSpy.show).toHaveBeenCalledWith('Please enter valid PIN (minimum 4 digits)', 'error');
  });

  it('should fail validation when amount is invalid', () => {
    component.form.cardNumber = '1234123412341234';
    component.form.pin = '1234';
    component.form.amount = 0;
    const isValid = component.validateForm();
    expect(isValid).toBeFalse();
    expect(toastServiceSpy.show).toHaveBeenCalledWith('Please enter valid amount', 'error');
  });

  it('should pass validation with correct data', () => {
    component.form = {
      cardNumber: '7366215852013979',
      pin: '2624',
      amount: 500,
      merchant: 'Test Merchant',
      type: 'PURCHASE'
    };
    expect(component.validateForm()).toBeTrue();
  });

  // =========================
  // TRANSACTION LOGIC
  // =========================

  it('should make transaction successfully', fakeAsync(() => {
    component.form = {
      cardNumber: '7366215852013979',
      pin: '2624',
      amount: 500,
      merchant: 'Shoes',
      type: 'PURCHASE'
    };
    cardServiceSpy.makeTransaction.and.returnValue(of({ status: 'SUCCESS' }));
    
    component.makePayment();
    tick();

    expect(toastServiceSpy.show).toHaveBeenCalledWith('Purchase completed successfully', 'success');
    expect(component.form.cardNumber).toBe(''); // Form reset
  }));

  // =========================
  // FILTERING & STATS
  // =========================

  it('should calculate stats correctly', () => {
    component.transactions = mockTransactions;
    component.calculateStats();
    expect(component.stats.totalSpent).toBe(2000);
    expect(component.stats.transactionCount).toBe(2);
    expect(component.stats.totalPayments).toBe(1); // One PAYMENT type in mock
  });

  it('should filter by type', () => {
    component.transactions = mockTransactions;
    component.filters.type = 'PURCHASE';
    const filtered = component.getFilteredTransactions();
    expect(filtered.length).toBe(1);
    expect(filtered[0].merchant).toBe('Shoes');
  });

  it('should filter by amount range', () => {
    component.transactions = mockTransactions;
    component.filters.minAmount = 1000;
    const filtered = component.getFilteredTransactions();
    expect(filtered.length).toBe(1);
    expect(filtered[0].amount).toBe(1500);
  });

  // =========================
  // UTILITIES & FORMATTING
  // =========================

  it('should format currency correctly', () => {
    const formatted = component.formatCurrency(500);
    // Matches Indian Rupee format used in component
    expect(formatted).toContain('500.00');
  });

  it('should return correct icon', () => {
    expect(component.getTransactionIcon('PURCHASE')).toBe('🛍️');
    expect(component.getTransactionIcon('UNKNOWN')).toBe('💰');
  });

  it('should unsubscribe on destroy', () => {
    const subSpy = spyOn(component['subscriptions'], 'unsubscribe');
    component.ngOnDestroy();
    expect(subSpy).toHaveBeenCalled();
  });
});