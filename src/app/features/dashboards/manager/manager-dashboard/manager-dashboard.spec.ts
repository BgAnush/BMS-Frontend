import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, NavigationEnd } from '@angular/router';
import { Subject } from 'rxjs';

import { ManagerDashboardComponent } from './manager-dashboard';
import { LoanService } from '../../../../core/services/loan.service';

describe('ManagerDashboardComponent', () => {

  let component: ManagerDashboardComponent;
  let fixture: ComponentFixture<ManagerDashboardComponent>;

  let routerSpy: jasmine.SpyObj<Router>;
  let loanServiceSpy: jasmine.SpyObj<LoanService>;
  let routerEvents$: Subject<any>;

  beforeEach(async () => {

    routerEvents$ = new Subject<any>();

    routerSpy = jasmine.createSpyObj('Router', ['navigate'], {
      url: '/manager-dashboard',
      events: routerEvents$.asObservable()
    });

    routerSpy.navigate.and.returnValue(Promise.resolve(true));

    loanServiceSpy = jasmine.createSpyObj('LoanService', [
      'getAllLoans',
      'deleteLoan',
      'getAllEmis'
    ]);

    await TestBed.configureTestingModule({
      imports: [ManagerDashboardComponent],
      providers: [
        { provide: Router, useValue: routerSpy },
        { provide: LoanService, useValue: loanServiceSpy }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ManagerDashboardComponent);
    component = fixture.componentInstance;
  });

  // =========================
  // CREATE
  // =========================
  it('should create component', () => {
    expect(component).toBeTruthy();
  });

  // =========================
  // INITIAL STATE
  // =========================
  it('should set dashboard as active menu initially', () => {

    component.ngOnInit();

    expect(component.activeMenu).toBe('dashboard');
  });

  // =========================
  // ROUTE CHANGE - ACCOUNTS
  // =========================
  it('should update active menu to accounts', (done) => {

    component.ngOnInit();

    routerEvents$.next(
      new NavigationEnd(1, '/manager-dashboard/accounts', '/manager-dashboard/accounts')
    );

    setTimeout(() => {
      expect(component.activeMenu).toBe('accounts');
      done();
    });
  });

  // =========================
  // ROUTE CHANGE - CREDIT CARD
  // =========================
  it('should update active menu to credit-cards', (done) => {

    component.ngOnInit();

    routerEvents$.next(
      new NavigationEnd(1, '/manager-dashboard/credit-card', '/manager-dashboard/credit-card')
    );

    setTimeout(() => {
      expect(component.activeMenu).toBe('credit-cards');
      done();
    });
  });

  // =========================
  // ROUTE CHANGE - LOANS
  // =========================
  it('should update active menu to loans', (done) => {

    component.ngOnInit();

    routerEvents$.next(
      new NavigationEnd(1, '/manager-dashboard/loans/pending', '/manager-dashboard/loans/pending')
    );

    setTimeout(() => {
      expect(component.activeMenu).toBe('loans');
      done();
    });
  });

  // =========================
  // NAVIGATE TO ACCOUNTS
  // =========================
  it('should navigate to accounts', () => {

    component.navigateToAccounts('123');

    expect(component.customerId).toBe('123');
    expect(component.activeMenu).toBe('accounts');

    expect(routerSpy.navigate).toHaveBeenCalledWith([
      '/manager-dashboard/accounts',
      '123'
    ]);
  });

  // =========================
  // EMPTY CUSTOMER ID
  // =========================
  it('should alert if customer id is empty', () => {

    spyOn(window, 'alert');

    component.navigateToAccounts('');

    expect(window.alert).toHaveBeenCalledWith('Please enter Customer ID');
  });

  // =========================
  // CREDIT CARD
  // =========================
  it('should navigate to credit card manager', () => {

    component.goToCreditCardManager();

    expect(component.activeMenu).toBe('credit-cards');

    expect(routerSpy.navigate).toHaveBeenCalledWith([
      '/manager-dashboard/credit-card'
    ]);
  });

  // =========================
  // LOANS
  // =========================
  it('should load pending loans', () => {

    component.loadPending();

    expect(component.activeMenu).toBe('loans');

    expect(routerSpy.navigate).toHaveBeenCalledWith([
      '/manager-dashboard/loans/pending'
    ]);
  });

  // =========================
  // DASHBOARD NAV
  // =========================
  it('should navigate to dashboard', () => {

    component.goToDashboard();

    expect(component.activeMenu).toBe('dashboard');

    expect(routerSpy.navigate).toHaveBeenCalledWith([
      '/manager-dashboard'
    ]);
  });

  // =========================
  // LOGOUT - CONFIRM
  // =========================
  it('should logout when confirmed', () => {

    spyOn(window, 'confirm').and.returnValue(true);
    spyOn(sessionStorage, 'clear');

    component.logout();

    expect(sessionStorage.clear).toHaveBeenCalled();
    expect(routerSpy.navigate).toHaveBeenCalledWith(['/login']);
  });

  // =========================
  // LOGOUT - CANCEL
  // =========================
  it('should not logout if cancelled', () => {

    spyOn(window, 'confirm').and.returnValue(false);
    spyOn(sessionStorage, 'clear');

    component.logout();

    expect(sessionStorage.clear).not.toHaveBeenCalled();
    expect(routerSpy.navigate).not.toHaveBeenCalledWith(['/login']);
  });

});