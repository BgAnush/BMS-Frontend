import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { Router } from '@angular/router';
import { provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { MyLoansComponent } from './my-loans'; // Ensure this path is correct
import { LoanService } from '../../../../../core/services/loan.service';
import { ChangeDetectorRef } from '@angular/core';

describe('MyLoansComponent', () => {
  let component: MyLoansComponent;
  let fixture: ComponentFixture<MyLoansComponent>;

  let loanSpy: jasmine.SpyObj<LoanService>;
  let router: Router;

  beforeEach(async () => {
    // 1. Setup Spies
    loanSpy = jasmine.createSpyObj('LoanService', [
      'getMyLoans',
      'closeLoan',
      'applyLoan'
    ]);

    await TestBed.configureTestingModule({
      // Component is standalone, so it goes in imports
      imports: [MyLoansComponent],
      providers: [
        { provide: LoanService, useValue: loanSpy },
        // 2. Fix for "reading root" error
        provideRouter([]) 
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(MyLoansComponent);
    component = fixture.componentInstance;
    
    // Setup Router Spy
    router = TestBed.inject(Router);
    spyOn(router, 'navigate');

    // Mock initial loan load to prevent errors during ngOnInit
    loanSpy.getMyLoans.and.returnValue(of([]));
  });

  // =========================
  // CREATE + LOAD
  // =========================
  it('should create and load loans', fakeAsync(() => {
    const mockLoans = [
      { loanNumber: 'L1', loanAmount: 1000, status: 'ACTIVE' },
      { loanNumber: 'L2', loanAmount: 500, status: 'CLOSED' }
    ];

    loanSpy.getMyLoans.and.returnValue(of(mockLoans));

    component.ngOnInit();
    tick();

    expect(component.loans.length).toBe(2);
    expect(component.activeLoansCount).toBe(1);
    expect(component.closedLoansCount).toBe(1);
    // Be careful with math logic here; ensure totalLoanAmount logic 
    // in your component only sums ACTIVE loans if that's the intent.
    expect(component.totalLoanAmount).toBe(1000); 
  }));

  // =========================
  // LOAD ERROR
  // =========================
  it('should handle load error', fakeAsync(() => {
    loanSpy.getMyLoans.and.returnValue(
      throwError(() => new Error('API Error'))
    );

    component.loadLoans();
    tick();

    expect(component.errorMsg).toBe('Failed to load loans');
    expect(component.loading).toBeFalse();
    expect(component.loans).toEqual([]);
  }));

  // =========================
  // VIEW EMI NAVIGATION
  // =========================
  it('should navigate to EMI details', () => {
    component.viewEMIs('L123');

    expect(router.navigate).toHaveBeenCalledWith([
      '/user/loan-details',
      'L123'
    ]);
  });

  it('should not navigate if loanNumber is empty', () => {
    component.viewEMIs('');
    expect(router.navigate).not.toHaveBeenCalled();
  });

  // =========================
  // CLOSE LOAN SUCCESS
  // =========================
  it('should close loan successfully', fakeAsync(() => {
    // Mock browser window globals
    spyOn(window, 'confirm').and.returnValue(true);
    spyOn(window, 'alert');

    loanSpy.closeLoan.and.returnValue(of({}));
    loanSpy.getMyLoans.and.returnValue(of([]));

    component.closeLoan('L1');
    tick();

    expect(loanSpy.closeLoan).toHaveBeenCalledWith('L1');
    expect(window.alert).toHaveBeenCalledWith('Loan Closed Successfully');
  }));

  // =========================
  // APPLY LOAN SUCCESS
  // =========================
  it('should apply loan successfully', fakeAsync(() => {
    spyOn(window, 'alert');

    loanSpy.applyLoan.and.returnValue(of({}));
    loanSpy.getMyLoans.and.returnValue(of([]));

    component.amount = 5000;
    component.tenureMonths = 12;
    component.loanType = 'PERSONAL';

    component.applyLoan();
    tick();

    // Verify mapping of variables to service call
    expect(loanSpy.applyLoan).toHaveBeenCalledWith({
      loanAmount: 5000,
      tenureMonths: 12,
      loanType: 'PERSONAL'
    });

    expect(window.alert).toHaveBeenCalledWith('Loan applied successfully');
    expect(component.amount).toBe(0);
  }));

  // =========================
  // APPLY LOAN VALIDATION ERROR
  // =========================
  it('should reject invalid loan application', () => {
    spyOn(window, 'alert');

    component.amount = 0;
    component.tenureMonths = 0;

    component.applyLoan();

    expect(window.alert).toHaveBeenCalledWith('Please fill all fields');
  });

  // =========================
  // CATEGORY FILTER TEST
  // =========================
  it('should categorize loans correctly', () => {
    component.loans = [
      { loanNumber: '1', loanAmount: 100, status: 'ACTIVE' },
      { loanNumber: '2', loanAmount: 200, status: 'CLOSED' },
      { loanNumber: '3', loanAmount: 300, status: 'PENDING' },
      { loanNumber: '4', loanAmount: 400, status: 'REJECTED' }
    ];

    component.categorizeLoans();

    expect(component.activeLoans.length).toBe(1);
    expect(component.closedLoans.length).toBe(1);
    expect(component.otherLoans.length).toBe(2);
  });
});