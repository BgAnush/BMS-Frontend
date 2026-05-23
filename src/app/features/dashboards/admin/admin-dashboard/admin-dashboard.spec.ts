import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router'; // Use provideRouter
import { of } from 'rxjs';

import { AdminDashboardComponent } from './admin-dashboard';
import { LoanService } from '../../../../core/services/loan.service';

describe('AdminDashboardComponent', () => {
  let component: AdminDashboardComponent;
  let fixture: ComponentFixture<AdminDashboardComponent>;
  let router: Router; // Use the actual Router type
  let loanServiceSpy: jasmine.SpyObj<LoanService>;

  beforeEach(async () => {
    // 1. Initialize the Service Spy
    loanServiceSpy = jasmine.createSpyObj('LoanService', [
      'getAllLoans',
      'deleteLoan',
      'getAllEmis'
    ]);

    await TestBed.configureTestingModule({
      // 2. Since it's standalone, it must be in imports
      imports: [AdminDashboardComponent], 
      providers: [
        // 3. This is the CRITICAL fix for ActivatedRoute/RouterLink errors
        provideRouter([]), 
        // 4. Provide the mock service
        { provide: LoanService, useValue: loanServiceSpy }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(AdminDashboardComponent);
    component = fixture.componentInstance;
    
    // 5. Get the router instance from the injector for spying
    router = TestBed.inject(Router);
    
    // Trigger initial data binding (optional but good practice)
    fixture.detectChanges();
  });

  it('should create component', () => {
    expect(component).toBeTruthy();
  });

  // =========================
  // LOGOUT
  // =========================
  it('should clear storage and navigate to login', () => {
    // Spy on browser globals
    spyOn(sessionStorage, 'clear');
    spyOn(localStorage, 'clear');
    // Spy on the router navigation
    const navigateSpy = spyOn(router, 'navigate');

    component.logout();

    expect(sessionStorage.clear).toHaveBeenCalled();
    expect(localStorage.clear).toHaveBeenCalled();
    expect(navigateSpy).toHaveBeenCalledWith(['/login']);
  });

  // =========================
  // LOAD ALL LOANS
  // =========================
  it('should load all loans and log them', () => {
    const mockLoans = [{ loanNumber: 'LN001' }];
    loanServiceSpy.getAllLoans.and.returnValue(of(mockLoans));
    const logSpy = spyOn(console, 'log');

    component.loadAllLoans();

    expect(loanServiceSpy.getAllLoans).toHaveBeenCalled();
    expect(logSpy).toHaveBeenCalledWith(mockLoans);
  });

  // =========================
  // DELETE LOAN
  // =========================
  it('should call delete loan API', () => {
    // Use the correct return type for your service
    loanServiceSpy.deleteLoan.and.returnValue(of(null as any));

    component.deleteLoan('LN001');

    expect(loanServiceSpy.deleteLoan).toHaveBeenCalledWith('LN001');
  });

  // =========================
  // LOAD ALL EMIS
  // =========================
  it('should load all emis and log them', () => {
    const mockEmis = [{ emiNumber: 1 }];
    loanServiceSpy.getAllEmis.and.returnValue(of(mockEmis));
    const logSpy = spyOn(console, 'log');

    component.loadAllEmis();

    expect(loanServiceSpy.getAllEmis).toHaveBeenCalled();
    expect(logSpy).toHaveBeenCalledWith(mockEmis);
  });
});