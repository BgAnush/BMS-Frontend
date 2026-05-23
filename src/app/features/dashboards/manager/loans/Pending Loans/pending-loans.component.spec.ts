import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { PendingLoansComponent } from './PendingLoans';
import { LoanService } from '../../../../../core/services/loan.service';
import { of, Subject, throwError } from 'rxjs';
import { ChangeDetectorRef } from '@angular/core';

describe('PendingLoansComponent', () => {
  let component: PendingLoansComponent;
  let fixture: ComponentFixture<PendingLoansComponent>;
  let loanServiceSpy: jasmine.SpyObj<LoanService>;

  const mockPendingLoans = [
    { loanNumber: 'L101', amount: 50000, status: 'PENDING' },
    { loanNumber: 'L102', amount: 75000, status: 'PENDING' }
  ];

  beforeEach(async () => {
    // Create a spy for LoanService
    loanServiceSpy = jasmine.createSpyObj('LoanService', [
      'getPendingLoans', 
      'approveLoan', 
      'rejectLoan'
    ]);

    await TestBed.configureTestingModule({
      imports: [PendingLoansComponent],
      providers: [
        { provide: LoanService, useValue: loanServiceSpy },
        ChangeDetectorRef
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(PendingLoansComponent);
    component = fixture.componentInstance;
  });

  it('should create the component', () => {
    loanServiceSpy.getPendingLoans.and.returnValue(of([]));
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  it('should load pending loans on initialization', fakeAsync(() => {
    // Arrange
    loanServiceSpy.getPendingLoans.and.returnValue(of(mockPendingLoans));

    // Act
    fixture.detectChanges(); // triggers ngOnInit
    tick();

    // Assert
    expect(component.loading).toBeFalse();
    expect(component.loans.length).toBe(2);
    expect(component.loans).toEqual(mockPendingLoans);
  }));

  it('should handle error when loading loans fails', fakeAsync(() => {
    // Arrange
    loanServiceSpy.getPendingLoans.and.returnValue(throwError(() => new Error('Server Error')));

    // Act
    component.loadPendingLoans();
    tick();

    // Assert
    expect(component.loading).toBeFalse();
    expect(component.loans.length).toBe(0);
  }));

  it('should approve a loan and reload the list', fakeAsync(() => {
    // Arrange
    spyOn(window, 'alert');
    loanServiceSpy.approveLoan.and.returnValue(of({}));
    loanServiceSpy.getPendingLoans.and.returnValue(of([])); // For the reload

    // Act
    component.approveLoan('L101');
    tick();

    // Assert
    expect(loanServiceSpy.approveLoan).toHaveBeenCalledWith('L101');
    expect(window.alert).toHaveBeenCalledWith('Loan Approved');
    expect(loanServiceSpy.getPendingLoans).toHaveBeenCalled();
  }));

  it('should reject a loan and reload the list', fakeAsync(() => {
    // Arrange
    spyOn(window, 'alert');
    loanServiceSpy.rejectLoan.and.returnValue(of({}));
    loanServiceSpy.getPendingLoans.and.returnValue(of([])); // For the reload

    // Act
    component.rejectLoan('L102');
    tick();

    // Assert
    expect(loanServiceSpy.rejectLoan).toHaveBeenCalledWith('L102');
    expect(window.alert).toHaveBeenCalledWith('Loan Rejected');
    expect(loanServiceSpy.getPendingLoans).toHaveBeenCalled();
  }));

it('should set loading to true while fetching loans', () => {
  // 1. Arrange: Use a Subject instead of of() to control timing
  const loanSubject = new Subject<any>();
  loanServiceSpy.getPendingLoans.and.returnValue(loanSubject.asObservable());
  
  // 2. Act: Trigger the load
  component.loadPendingLoans();
  
  // 3. Assert: Loading should be true because the Subject hasn't emitted yet
  expect(component.loading).toBeTrue();

  // 4. Cleanup: Emit data and close the stream
  loanSubject.next(mockPendingLoans);
  expect(component.loading).toBeFalse();
});
});