import {
  ComponentFixture,
  TestBed
} from '@angular/core/testing';

import {
  of,
  throwError
} from 'rxjs';

import { BankOperationsComponent } from './bank-operations';

import { TransactionService } from '../../../../core/services/transaction.service';

import { ToastService } from '../../../../shared/toast/toast.service';

describe('BankOperationsComponent', () => {

  let component: BankOperationsComponent;

  let fixture: ComponentFixture<BankOperationsComponent>;

  let transactionServiceSpy:
    jasmine.SpyObj<TransactionService>;

  let toastServiceSpy:
    jasmine.SpyObj<ToastService>;

  beforeEach(async () => {

    // =========================
    // SERVICE SPY OBJECTS
    // =========================

    transactionServiceSpy =
      jasmine.createSpyObj(
        'TransactionService',
        [
          'deposit',
          'withdraw',
          'transfer'
        ]
      );

    toastServiceSpy =
      jasmine.createSpyObj(
        'ToastService',
        [
          'show'
        ]
      );

    // =========================
    // TEST MODULE
    // =========================

    await TestBed.configureTestingModule({

      imports: [
        BankOperationsComponent
      ],

      providers: [

        {
          provide: TransactionService,
          useValue: transactionServiceSpy
        },

        {
          provide: ToastService,
          useValue: toastServiceSpy
        }

      ]

    }).compileComponents();

    fixture =
      TestBed.createComponent(
        BankOperationsComponent
      );

    component =
      fixture.componentInstance;

    fixture.detectChanges();

  });

  // =========================
  // COMPONENT CREATION
  // =========================

  it('should create component', () => {

    expect(component)
      .toBeTruthy();

  });

  // =========================
  // DEPOSIT SUCCESS
  // =========================

  it('should deposit successfully', () => {

    component.depositAmount = '5000';

    transactionServiceSpy.deposit
      .and.returnValue(of('Success'));

    component.deposit();

    expect(
      transactionServiceSpy.deposit
    ).toHaveBeenCalledWith(5000);

    expect(
      toastServiceSpy.show
    ).toHaveBeenCalledWith(
      'Deposit Successful 💰',
      'success'
    );

    expect(component.depositAmount)
      .toBe('0');

    expect(component.isProcessing)
      .toBeFalse();

  });

  // =========================
  // INVALID DEPOSIT AMOUNT
  // =========================

  it('should show error for invalid deposit amount', () => {

    component.depositAmount = '0';

    component.deposit();

    expect(
      toastServiceSpy.show
    ).toHaveBeenCalledWith(
      'Please enter a valid deposit amount ⚠️',
      'error'
    );

    expect(
      transactionServiceSpy.deposit
    ).not.toHaveBeenCalled();

  });

  // =========================
  // DEPOSIT FAILURE
  // =========================

  it('should handle deposit error', () => {

    component.depositAmount = '5000';

    transactionServiceSpy.deposit
      .and.returnValue(
        throwError(() => new Error('Deposit Error'))
      );

    component.deposit();

    expect(
      toastServiceSpy.show
    ).toHaveBeenCalledWith(
      'Deposit Failed ❌',
      'error'
    );

    expect(component.isProcessing)
      .toBeFalse();

  });

  // =========================
  // WITHDRAW SUCCESS
  // =========================

  it('should withdraw successfully', () => {

    component.withdrawAmount = '2000';

    transactionServiceSpy.withdraw
      .and.returnValue(of('Success'));

    component.withdraw();

    expect(
      transactionServiceSpy.withdraw
    ).toHaveBeenCalledWith(2000);

    expect(
      toastServiceSpy.show
    ).toHaveBeenCalledWith(
      'Withdraw Successful 💸',
      'success'
    );

    expect(component.withdrawAmount)
      .toBe('0');

    expect(component.isProcessing)
      .toBeFalse();

  });

  // =========================
  // INVALID WITHDRAW AMOUNT
  // =========================

  it('should show error for invalid withdraw amount', () => {

    component.withdrawAmount = '-1';

    component.withdraw();

    expect(
      toastServiceSpy.show
    ).toHaveBeenCalledWith(
      'Please enter a valid withdrawal amount ⚠️',
      'error'
    );

    expect(
      transactionServiceSpy.withdraw
    ).not.toHaveBeenCalled();

  });

  // =========================
  // WITHDRAW FAILURE
  // =========================

  it('should handle withdraw error', () => {

    component.withdrawAmount = '3000';

    transactionServiceSpy.withdraw
      .and.returnValue(
        throwError(() => new Error('Withdraw Error'))
      );

    component.withdraw();

    expect(
      toastServiceSpy.show
    ).toHaveBeenCalledWith(
      'Withdraw Failed ❌',
      'error'
    );

    expect(component.isProcessing)
      .toBeFalse();

  });

  // =========================
  // TRANSFER SUCCESS
  // =========================

  it('should transfer successfully', () => {

    component.targetAccount =
      '1234567890';

    component.transferAmount =
      '1500';

    transactionServiceSpy.transfer
      .and.returnValue(of('Success'));

    component.transfer();

    expect(
      transactionServiceSpy.transfer
    ).toHaveBeenCalledWith(
      '1234567890',
      1500
    );

    expect(
      toastServiceSpy.show
    ).toHaveBeenCalledWith(
      'Transfer Successful 🔁',
      'success'
    );

    expect(component.transferAmount)
      .toBe('0');

    expect(component.targetAccount)
      .toBe('');

    expect(component.isProcessing)
      .toBeFalse();

  });

  // =========================
  // EMPTY TARGET ACCOUNT
  // =========================

  it('should show error if target account is empty', () => {

    component.targetAccount = '';

    component.transferAmount = '1000';

    component.transfer();

    expect(
      toastServiceSpy.show
    ).toHaveBeenCalledWith(
      'Please enter a target account number ⚠️',
      'error'
    );

    expect(
      transactionServiceSpy.transfer
    ).not.toHaveBeenCalled();

  });

  // =========================
  // INVALID TRANSFER AMOUNT
  // =========================

  it('should show error for invalid transfer amount', () => {

    component.targetAccount =
      '1234567890';

    component.transferAmount = '0';

    component.transfer();

    expect(
      toastServiceSpy.show
    ).toHaveBeenCalledWith(
      'Please enter a valid transfer amount ⚠️',
      'error'
    );

    expect(
      transactionServiceSpy.transfer
    ).not.toHaveBeenCalled();

  });

  // =========================
  // TRANSFER FAILURE
  // =========================

  it('should handle transfer error', () => {

    component.targetAccount =
      '1234567890';

    component.transferAmount =
      '1000';

    transactionServiceSpy.transfer
      .and.returnValue(
        throwError(() => new Error('Transfer Error'))
      );

    component.transfer();

    expect(
      toastServiceSpy.show
    ).toHaveBeenCalledWith(
      'Transfer Failed ❌',
      'error'
    );

    expect(component.isProcessing)
      .toBeFalse();

  });

  // =========================
  // PREVENT DUPLICATE REQUESTS
  // =========================

  it('should prevent duplicate requests', () => {

    component.isProcessing = true;

    component.deposit();

    expect(
      transactionServiceSpy.deposit
    ).not.toHaveBeenCalled();

  });

});