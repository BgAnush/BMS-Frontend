import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { ApplyLoanComponent } from './apply-loan';
import { LoanService } from '../../../../../core/services/loan.service';
import { ToastService } from '../../../../../shared/toast/toast.service';
import { Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { FormsModule } from '@angular/forms';
import { provideRouter } from '@angular/router';

describe('ApplyLoanComponent', () => {
  let component: ApplyLoanComponent;
  let fixture: ComponentFixture<ApplyLoanComponent>;
  
  // Spies
  let loanServiceSpy: jasmine.SpyObj<LoanService>;
  let toastServiceSpy: jasmine.SpyObj<ToastService>;
  let router: Router;

  beforeEach(async () => {
    // 1. Create Spies for Services
    loanServiceSpy = jasmine.createSpyObj('LoanService', ['applyLoan']);
    toastServiceSpy = jasmine.createSpyObj('ToastService', ['show']);

    await TestBed.configureTestingModule({
      // Since it's a standalone component, it goes in imports
      imports: [ApplyLoanComponent, FormsModule],
      providers: [
        { provide: LoanService, useValue: loanServiceSpy },
        { provide: ToastService, useValue: toastServiceSpy },
        // 2. THIS IS THE FIX: provideRouter([]) initializes the 'root' route context
        provideRouter([])
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ApplyLoanComponent);
    component = fixture.componentInstance;
    router = TestBed.inject(Router); // Inject the actual router to spy on it
    spyOn(router, 'navigate'); // Spy on the navigate method specifically
    
    fixture.detectChanges();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  // --- Logic Tests ---

  it('should calculate interest rate correctly based on loan type', () => {
    component.loanType = 'GOLD';
    expect(component.getInterestRate()).toBe(8.5);
    
    component.loanType = 'HOME';
    expect(component.getInterestRate()).toBe(9.0);
  });

  it('should calculate EMI correctly for valid inputs', () => {
    component.amount = 100000;
    component.tenureMonths = 12;
    component.loanType = 'PERSONAL';

    const emi = component.calculateEMI();
    // Expected roughly 8814.86 for 10.5% rate
    expect(emi).toBeCloseTo(8814.86, 1);
  });

  it('should return 0 EMI if amount or tenure is invalid', () => {
    component.amount = 0;
    component.tenureMonths = 12;
    expect(component.calculateEMI()).toBe(0);
  });

  // --- Submission Tests ---

  it('should show error toast if validation fails on applyLoan', () => {
    component.amount = -100; // Invalid amount
    component.applyLoan();

    expect(toastServiceSpy.show).toHaveBeenCalledWith(
      "Please enter valid amount and tenure", 
      "error"
    );
    expect(loanServiceSpy.applyLoan).not.toHaveBeenCalled();
  });

  it('should call loanService and navigate on success', fakeAsync(() => {
    const mockResponse = { loanId: 'LOAN123' };
    loanServiceSpy.applyLoan.and.returnValue(of(mockResponse));
    
    component.amount = 50000;
    component.tenureMonths = 24;
    
    component.applyLoan();
    tick(); // Resolve the observable

    expect(loanServiceSpy.applyLoan).toHaveBeenCalled();
    expect(toastServiceSpy.show).toHaveBeenCalledWith(
      'Loan Applied Successfully! Ref: LOAN123', 
      'success'
    );
    expect(router.navigate).toHaveBeenCalledWith(['/user/my-loans']);
  }));

  it('should handle service error gracefully', fakeAsync(() => {
    const errorResponse = { error: { message: 'Ineligible' } };
    loanServiceSpy.applyLoan.and.returnValue(throwError(() => errorResponse));

    component.amount = 50000;
    component.tenureMonths = 24;
    
    component.applyLoan();
    tick();

    expect(toastServiceSpy.show).toHaveBeenCalledWith('Ineligible', 'error');
    expect(router.navigate).not.toHaveBeenCalled();
  }));
});