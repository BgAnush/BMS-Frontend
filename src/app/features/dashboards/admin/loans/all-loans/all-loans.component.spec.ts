import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { AllLoansComponent, Loan } from './all-loans';
import { FormsModule } from '@angular/forms';
import { ChangeDetectorRef } from '@angular/core';

describe('AllLoansComponent', () => {
  let component: AllLoansComponent;
  let fixture: ComponentFixture<AllLoansComponent>;

  const mockLoans: Loan[] = [
    {
      loanId: 1,
      loanNumber: "GL-101",
      userId: 2,
      accountNumber: "403503",
      loanAmount: 50000,
      interestRate: 7.5,
      tenureMonths: 12,
      emiAmount: 4337,
      loanType: "GOLD",
      status: "ACTIVE",
      createdAt: "2026-04-26T10:00:00"
    },
    {
      loanId: 2,
      loanNumber: "PL-202",
      userId: 3,
      accountNumber: "505505",
      loanAmount: 100000,
      interestRate: 10.5,
      tenureMonths: 24,
      emiAmount: 5000,
      loanType: "PERSONAL",
      status: "PENDING",
      createdAt: "2026-05-01T10:00:00"
    }
  ];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AllLoansComponent, FormsModule],
      providers: [ChangeDetectorRef]
    }).compileComponents();

    fixture = TestBed.createComponent(AllLoansComponent);
    component = fixture.componentInstance;
  });

  it('should create and load mock data on init', fakeAsync(() => {
    fixture.detectChanges(); // Trigger ngOnInit
    tick(500); // Wait for the setTimeout in loadMockData
    
    expect(component.allLoans.length).toBeGreaterThan(0);
    expect(component.loading).toBeFalse();
  }));


  it('should filter loans by search term', () => {
    component.allLoans = [...mockLoans];
    component.searchTerm = 'GL-101';
    component.applyFilters();

    expect(component.filteredLoans.length).toBe(1);
    expect(component.filteredLoans[0].loanNumber).toBe('GL-101');
  });

  it('should filter by loan status', () => {
    component.allLoans = [...mockLoans];
    component.filterStatus = 'PENDING';
    component.applyFilters();

    expect(component.filteredLoans.length).toBe(1);
    expect(component.filteredLoans[0].status).toBe('PENDING');
  });

  it('should filter by amount range', () => {
    component.allLoans = [...mockLoans];
    component.filterAmountRange.min = 60000;
    component.applyFilters();

    expect(component.filteredLoans.length).toBe(1);
    expect(component.filteredLoans[0].loanAmount).toBe(100000);
  });


  it('should sort loans by amount in descending order', () => {
    component.allLoans = [...mockLoans];
    component.sortColumn = 'loanAmount';
    component.sortDirection = 'desc';
    component.applyFilters();

    expect(component.filteredLoans[0].loanAmount).toBe(100000);
    expect(component.filteredLoans[1].loanAmount).toBe(50000);
  });

  it('should calculate statistics correctly', () => {
    component.filteredLoans = [...mockLoans];
    
    expect(component.totalLoans).toBe(2);
    expect(component.totalLoanAmount).toBe(150000);
    expect(component.averageLoanAmount).toBe(75000);
    expect(component.uniqueUsers).toBe(2);
  });


  it('should return correct paginated loans', () => {
    component.filteredLoans = [...mockLoans]; // 2 items
    component.itemsPerPage = 1;
    component.currentPage = 2;

    const result = component.paginatedLoans;
    expect(result.length).toBe(1);
    expect(result[0].loanId).toBe(2);
  });

  it('should delete a loan after confirmation', fakeAsync(() => {
    component.allLoans = [...mockLoans];
    spyOn(window, 'confirm').and.returnValue(true);
    
    component.deleteLoan(mockLoans[0]);
    tick(500); // Wait for mock API delete

    expect(component.allLoans.length).toBe(1);
    expect(component.allLoans[0].loanId).toBe(2);
  }));


  it('should return correct status badge class', () => {
    expect(component.getStatusBadgeClass('ACTIVE')).toBe('status-approved');
    expect(component.getStatusBadgeClass('REJECTED')).toBe('status-rejected');
    expect(component.getStatusBadgeClass('UNKNOWN')).toBe('status-pending');
  });

  it('should format currency for Indian Rupee', () => {
    const formatted = component.formatAmount(1000);
    // Regex allows for potential space variations in different environments
    expect(formatted).toMatch(/₹\s*1,000\.00/);
  });

  it('should open and close the details modal', () => {
    component.viewLoanDetails(mockLoans[0]);
    expect(component.showDetailsModal).toBeTrue();
    expect(component.selectedLoan).toEqual(mockLoans[0]);

    component.closeDetailsModal();
    expect(component.showDetailsModal).toBeFalse();
    expect(component.selectedLoan).toBeNull();
  });
});