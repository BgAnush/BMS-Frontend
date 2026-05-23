import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';
import { of, throwError, Subject } from 'rxjs';

import { LoanDetailsComponent } from './loan-details';
import { LoanService } from '../../../../../core/services/loan.service';
import { ChangeDetectorRef } from '@angular/core';

describe('LoanDetailsComponent', () => {
  let component: LoanDetailsComponent;
  let fixture: ComponentFixture<LoanDetailsComponent>;

  let loanSpy: jasmine.SpyObj<LoanService>;
  let cdrSpy: jasmine.SpyObj<ChangeDetectorRef>;

  // Mock route params stream
  const routeParams$ = new Subject<any>();

  const mockActivatedRoute = {
    params: routeParams$.asObservable()
  };

  beforeEach(async () => {
    loanSpy = jasmine.createSpyObj('LoanService', [
      'getUserEmis',
      'payEmi'
    ]);

    cdrSpy = jasmine.createSpyObj('ChangeDetectorRef', ['detectChanges', 'markForCheck']);

    await TestBed.configureTestingModule({
      imports: [LoanDetailsComponent],
      providers: [
        { provide: LoanService, useValue: loanSpy },
        { provide: ChangeDetectorRef, useValue: cdrSpy },
        { provide: ActivatedRoute, useValue: mockActivatedRoute }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(LoanDetailsComponent);
    component = fixture.componentInstance;
  });

  // =========================
  // CREATE
  // =========================
  it('should create component', () => {
    expect(component).toBeTruthy();
  });

  // =========================
  // LOAD EMIs SUCCESS
  // =========================
  it('should load EMIs successfully', fakeAsync(() => {
    const mockEmis: any[] = [
      { emiNumber: 1, amount: 100, dueDate: '2025-01-01', status: 'PAID' },
      { emiNumber: 2, amount: 100, dueDate: '2025-02-01', status: 'PENDING' }
    ];

    loanSpy.getUserEmis.and.returnValue(of(mockEmis));

    fixture.detectChanges(); // triggers ngOnInit

    // simulate route param AFTER subscription is active
    routeParams$.next({ loanNumber: 'LN123' });

    fixture.detectChanges();

    expect(component.loanNumber).toBe('LN123');
    expect(component.emis.length).toBe(2);
    expect(component.paidEmisCount).toBe(1);
    expect(component.remainingEmisCount).toBe(1);
  }));

  // =========================
  // LOAD EMIs ERROR
  // =========================
  it('should handle EMI load error', fakeAsync(() => {
    loanSpy.getUserEmis.and.returnValue(
      throwError(() => new Error('API Error'))
    );

    routeParams$.next({ loanNumber: 'LN123' });

    tick();

    expect(component.emis).toEqual([]);
    expect(component.isLoading).toBeFalse();
  }));

  // =========================
  // SUMMARY LOGIC
  // =========================
  it('should calculate EMI summary correctly', () => {
    component.emis = [
      { emiNumber: 1, amount: 100, dueDate: '', status: 'PAID' },
      { emiNumber: 2, amount: 100, dueDate: '', status: 'PAID' },
      { emiNumber: 3, amount: 100, dueDate: '', status: 'PENDING' }
    ];

    component.calculateSummary();

    expect(component.paidEmisCount).toBe(2);
    expect(component.remainingEmisCount).toBe(1);
  });

  // =========================
  // IS PAYABLE LOGIC
  // =========================
  it('should check EMI is payable', () => {
    const today = new Date().toISOString().split('T')[0];
    const result = component.isPayable(today, 'PENDING');
    expect(result).toBeTrue();
  });

  it('should not allow paid EMI', () => {
    const today = new Date().toISOString().split('T')[0];
    const result = component.isPayable(today, 'PAID');
    expect(result).toBeFalse();
  });

  // =========================
  // PAY EMI SUCCESS
  // =========================
  it('should pay EMI successfully', fakeAsync(() => {
    spyOn(window, 'alert');
    spyOn(window, 'confirm').and.returnValue(true);

    loanSpy.payEmi.and.returnValue(of<any>({ success: true }));
    spyOn(component, 'loadEMIs');

    component.loanNumber = 'LN123';
    component.payEMI(1);

    tick();

    expect(loanSpy.payEmi).toHaveBeenCalledWith('LN123', 1);
    // Updated to match your component's alert string
    expect(window.alert).toHaveBeenCalledWith('Success! EMI #1 has been recorded. ✅');
    expect(component.loadEMIs).toHaveBeenCalled();
  }));

  // =========================
  // PAY EMI ERROR
  // =========================
  it('should handle EMI payment failure', fakeAsync(() => {
    spyOn(window, 'alert');
    spyOn(window, 'confirm').and.returnValue(true);

    loanSpy.payEmi.and.returnValue(
      throwError(() => ({ error: { message: 'Payment Failed' } }))
    );

    component.loanNumber = 'LN123';
    component.payEMI(1);

    tick();

    // Updated to match your component's alert string template
    expect(window.alert).toHaveBeenCalledWith('Error: Payment Failed ❌');
  }));

  // =========================
  // INVALID EMI NUMBER
  // =========================
  it('should not call API for invalid EMI number', () => {
    component.payEMI(0);
    expect(loanSpy.payEmi).not.toHaveBeenCalled();
  });

  // =========================
  // STATUS CLASS LOGIC
  // =========================
  it('should return correct status classes', () => {
    expect(component.getStatusClass('PAID')).toBe('badge-success');
    expect(component.getStatusClass('PENDING')).toBe('badge-warning');
  });
});