import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { Router, provideRouter, ActivatedRoute } from '@angular/router';
import { of, throwError } from 'rxjs';

import { UserDashboard } from './user-dashboard';
import { TransactionService } from '../../../../core/services/transaction.service';
import { LoanService } from '../../../../core/services/loan.service';
import { UserService } from '../../../../core/services/user.service';
import { ToastService } from '../../../../shared/toast/toast.service';

describe('UserDashboard', () => {
  let component: UserDashboard;
  let fixture: ComponentFixture<UserDashboard>;

  let routerSpy: jasmine.SpyObj<Router>;
  let transactionSpy: jasmine.SpyObj<TransactionService>;
  let loanSpy: jasmine.SpyObj<LoanService>;
  let userSpy: jasmine.SpyObj<UserService>;
  let toastSpy: jasmine.SpyObj<ToastService>;

  beforeEach(async () => {
    routerSpy = jasmine.createSpyObj('Router', ['navigate']);
    transactionSpy = jasmine.createSpyObj('TransactionService', ['deposit', 'withdraw', 'transfer']);
    loanSpy = jasmine.createSpyObj('LoanService', ['getMyLoans']);
    userSpy = jasmine.createSpyObj('UserService', ['getMyAccount']);
    toastSpy = jasmine.createSpyObj('ToastService', ['show']);

    await TestBed.configureTestingModule({
      imports: [UserDashboard],
      providers: [
        provideRouter([]),
        { provide: ActivatedRoute, useValue: { snapshot: { paramMap: { get: () => null } } } },
        { provide: Router, useValue: routerSpy },
        { provide: TransactionService, useValue: transactionSpy },
        { provide: LoanService, useValue: loanSpy },
        { provide: UserService, useValue: userSpy },
        { provide: ToastService, useValue: toastSpy }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(UserDashboard);
    component = fixture.componentInstance;
  });

  // ======================
  // INIT
  // ======================
  it('should create and load initial data', fakeAsync(() => {
    userSpy.getMyAccount.and.returnValue(of<any>({ balance: 1000 }));
    loanSpy.getMyLoans.and.returnValue(of<any>([{ status: 'ACTIVE' }]));

    fixture.detectChanges();
    tick();

    expect(component.accountBalance).toBe(1000);
    expect(component.activeLoansCount).toBe(1);
  }));

  // ======================
  // LOGOUT
  // ======================
  it('should logout', () => {
    spyOn(sessionStorage, 'clear');
    spyOn(localStorage, 'clear');

    component.logout();

    expect(sessionStorage.clear).toHaveBeenCalled();
    expect(localStorage.clear).toHaveBeenCalled();
    expect(routerSpy.navigate).toHaveBeenCalledWith(['/login']);
  });

  // ======================
  // DEPOSIT
  // ======================
  it('should handle deposit successfully', fakeAsync(() => {
    userSpy.getMyAccount.and.returnValue(of<any>({ balance: 1000 }));
    loanSpy.getMyLoans.and.returnValue(of<any>([]));

    fixture.detectChanges();
    tick();

    transactionSpy.deposit.and.returnValue(of<any>({ status: 'SUCCESS' }));

    component.depositAmount = 500;
    component.deposit();

    tick();

    expect(transactionSpy.deposit).toHaveBeenCalledWith(500);
    expect(toastSpy.show).toHaveBeenCalledWith('Deposit Successful 💰', 'success');
  }));

  // ======================
  // WITHDRAW
  // ======================
  it('should withdraw money successfully', fakeAsync(() => {
    userSpy.getMyAccount.and.returnValue(of<any>({ balance: 1000 }));
    loanSpy.getMyLoans.and.returnValue(of<any>([]));

    fixture.detectChanges();
    tick();

    transactionSpy.withdraw.and.returnValue(of<any>({ status: 'SUCCESS' }));

    component.withdrawAmount = 200;
    component.withdraw();

    tick();

    expect(transactionSpy.withdraw).toHaveBeenCalledWith(200);
    expect(toastSpy.show).toHaveBeenCalledWith('Withdraw Successful 💸', 'success');
  }));

  // ======================
  // TRANSFER
  // ======================
  it('should transfer money successfully', fakeAsync(() => {
    userSpy.getMyAccount.and.returnValue(of<any>({ balance: 1000 }));
    loanSpy.getMyLoans.and.returnValue(of<any>([]));

    fixture.detectChanges();
    tick();

    transactionSpy.transfer.and.returnValue(of<any>({ transactionId: 'TXN1' }));

    component.targetAccount = 'ACC123';
    component.transferAmount = 100;

    component.transfer();

    tick();

    expect(transactionSpy.transfer).toHaveBeenCalledWith('ACC123', 100);
    expect(toastSpy.show).toHaveBeenCalledWith('Transfer Successful 🔄', 'success');
  }));

  // ======================
  // INVALID DEPOSIT
  // ======================
  it('should reject invalid deposit', () => {
    component.depositAmount = 0;

    component.deposit();

    expect(toastSpy.show).toHaveBeenCalledWith(
      'Enter valid deposit amount ❌',
      'error'
    );
  });

  // ======================
  // INVALID TRANSFER
  // ======================
  it('should reject invalid transfer', () => {
    component.targetAccount = '';
    component.transferAmount = 0;

    component.transfer();

    expect(toastSpy.show).toHaveBeenCalledWith(
      'Enter valid transfer details ❌',
      'error'
    );
  });

  // ======================
  // ACTIVE LOANS
  // ======================
  it('should count only ACTIVE loans', fakeAsync(() => {
    userSpy.getMyAccount.and.returnValue(of<any>({ balance: 1000 }));
    loanSpy.getMyLoans.and.returnValue(of<any>([
      { status: 'ACTIVE' },
      { status: 'CLOSED' },
      { status: 'ACTIVE' }
    ]));

    fixture.detectChanges();
    tick();

    expect(component.activeLoansCount).toBe(2);
  }));

  // ======================
  // BALANCE ERROR
  // ======================
  it('should handle balance load error', fakeAsync(() => {
    userSpy.getMyAccount.and.returnValue(throwError(() => new Error('API Error')));
    loanSpy.getMyLoans.and.returnValue(of<any>([]));

    fixture.detectChanges();
    tick();

    expect(toastSpy.show).toHaveBeenCalledWith(
      'Failed to load balance ❌',
      'error'
    );
  }));
});