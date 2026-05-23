import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { AllEmisComponent, EMI } from './all-emis';
import { LoanService } from '../../../../../core/services/loan.service';
import { of, throwError, Subject } from 'rxjs';
import { FormsModule } from '@angular/forms';
import { ChangeDetectorRef } from '@angular/core';

describe('AllEmisComponent', () => {
  let component: AllEmisComponent;
  let fixture: ComponentFixture<AllEmisComponent>;
  let loanServiceSpy: jasmine.SpyObj<LoanService>;

  const mockEmis: EMI[] = [
    { loanId: 'L001', emiNumber: 1, dueDate: '2026-01-10', amount: 5000, status: 'PAID' },
    { loanId: 'L001', emiNumber: 2, dueDate: '2026-02-10', amount: 5000, status: 'PENDING' },
    { loanId: 'L002', emiNumber: 1, dueDate: '2025-12-10', amount: 3000, status: 'OVERDUE' },
    { loanId: 'L003', emiNumber: 5, dueDate: '2024-01-10', amount: 10000, status: 'CLOSED' }
  ];

  beforeEach(async () => {
    loanServiceSpy = jasmine.createSpyObj('LoanService', ['getAllEmis']);

    await TestBed.configureTestingModule({
      imports: [AllEmisComponent, FormsModule],
      providers: [
        { provide: LoanService, useValue: loanServiceSpy },
        ChangeDetectorRef
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(AllEmisComponent);
    component = fixture.componentInstance;
  });

  it('should create and load non-closed EMIs by default', () => {
    loanServiceSpy.getAllEmis.and.returnValue(of(mockEmis));
    fixture.detectChanges(); // ngOnInit

    expect(component.allEmis.length).toBe(3); // 'CLOSED' should be filtered out
    expect(component.allEmis.find(e => e.status === 'CLOSED')).toBeUndefined();
  });


  it('should filter by status', () => {
    loanServiceSpy.getAllEmis.and.returnValue(of(mockEmis));
    fixture.detectChanges();

    component.filterStatus = 'OVERDUE';
    component.applyFilters();
    expect(component.filteredEmis.length).toBe(1);
    expect(component.filteredEmis[0].status).toBe('OVERDUE');
  });

  it('should filter by amount range', () => {
    loanServiceSpy.getAllEmis.and.returnValue(of(mockEmis));
    fixture.detectChanges();

    component.filterAmountRange.min = 4000;
    component.filterAmountRange.max = 6000;
    component.applyFilters();
    expect(component.filteredEmis.length).toBe(2); // The two 5000 amount EMIs
  });


  it('should show closed EMIs when showClosed is toggled', () => {
    loanServiceSpy.getAllEmis.and.returnValue(of(mockEmis));
    component.showClosedEmis(); // calls loadAllEmis

    expect(component.allEmis.length).toBe(4);
    expect(component.allEmis.some(e => e.status === 'CLOSED')).toBeTrue();
  });


  it('should sort by amount in descending order', () => {
    loanServiceSpy.getAllEmis.and.returnValue(of(mockEmis));
    fixture.detectChanges();

    component.sortColumn = 'amount';
    component.sortDirection = 'desc';
    component.applyFilters();

    expect(component.filteredEmis[0].amount).toBe(5000); 
    expect(component.filteredEmis[component.filteredEmis.length - 1].amount).toBe(3000);
  });



  it('should calculate days overdue correctly', () => {
    // Mock today's date to verify math
    jasmine.clock().install();
    jasmine.clock().mockDate(new Date('2026-02-15'));

    const overdueDays = component.getDaysOverdue('2026-02-10');
    expect(overdueDays).toBe(5);

    jasmine.clock().uninstall();
  });

  it('should open and close the details modal', () => {
    const testEmi = mockEmis[0];
    component.viewEmiDetails(testEmi);
    expect(component.showDetailsModal).toBeTrue();
    expect(component.selectedEmi).toEqual(testEmi);

    component.closeDetailsModal();
    expect(component.showDetailsModal).toBeFalse();
    expect(component.selectedEmi).toBeNull();
  });

  it('should trigger CSV download', () => {
    loanServiceSpy.getAllEmis.and.returnValue(of(mockEmis));
    fixture.detectChanges();
    
    const linkSpy = jasmine.createSpyObj('a', ['click']);
    spyOn(document, 'createElement').and.returnValue(linkSpy);
    spyOn(window.URL, 'createObjectURL').and.returnValue('mock-url');
    spyOn(window.URL, 'revokeObjectURL');

    component.exportToCSV();

    expect(document.createElement).toHaveBeenCalledWith('a');
    expect(linkSpy.download).toBe('emis.csv');
    expect(linkSpy.click).toHaveBeenCalled();
  });
});