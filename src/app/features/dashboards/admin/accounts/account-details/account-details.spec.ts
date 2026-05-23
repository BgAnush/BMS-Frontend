import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { ActivatedRoute, Router } from '@angular/router';
import { of, throwError } from 'rxjs';

import { AccountDetails } from './account-details';
import { AccountService } from '../../../../../core/services/account.service';

describe('AccountDetails', () => {

  let component: AccountDetails;
  let fixture: ComponentFixture<AccountDetails>;

  let routerSpy: jasmine.SpyObj<Router>;
  let accountServiceSpy: jasmine.SpyObj<AccountService>;

  let routeMock: any;

  beforeEach(async () => {

    routerSpy = jasmine.createSpyObj('Router', ['navigate']);
    accountServiceSpy = jasmine.createSpyObj('AccountService', ['getAccount']);

    routeMock = {
      snapshot: {
        paramMap: {
          get: jasmine.createSpy('get').and.returnValue('123456')
        }
      }
    };

    await TestBed.configureTestingModule({
      imports: [AccountDetails],
      providers: [
        { provide: Router, useValue: routerSpy },
        { provide: AccountService, useValue: accountServiceSpy },
        { provide: ActivatedRoute, useValue: routeMock }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(AccountDetails);
    component = fixture.componentInstance;
  });

  // =====================
  // CREATE TEST
  // =====================
  it('should create', () => {
    expect(component).toBeTruthy();
  });

  // =====================
  // SUCCESS LOAD TEST
  // =====================
  it('should load account successfully', fakeAsync(() => {

    const mockAccount = {
      accountNumber: '123456',
      balance: 5000
    };

    accountServiceSpy.getAccount.and.returnValue(of(mockAccount));

    fixture.detectChanges(); // triggers ngOnInit
    tick();

    expect(accountServiceSpy.getAccount).toHaveBeenCalledWith('123456');

    expect(component.account).toEqual(mockAccount);
    expect(component.loading).toBeFalse();
  }));

  // =====================
  // INVALID ACCOUNT NUMBER
  // =====================
  it('should handle invalid account number', () => {

    routeMock.snapshot.paramMap.get.and.returnValue(null);

    fixture = TestBed.createComponent(AccountDetails);
    component = fixture.componentInstance;

    fixture.detectChanges();

    expect(component.errorMsg).toBe('Invalid account number');
    expect(component.loading).toBeFalse();
  });

  // =====================
  // API ERROR
  // =====================
  it('should handle API error', fakeAsync(() => {

    accountServiceSpy.getAccount.and.returnValue(
      throwError(() => new Error('API Error'))
    );

    fixture.detectChanges();
    tick();

    expect(component.errorMsg).toBe('Failed to load account details');
    expect(component.loading).toBeFalse();
  }));

  // =====================
  // GO BACK
  // =====================
  it('should navigate back to accounts list', () => {

    component.goBack();

    expect(routerSpy.navigate).toHaveBeenCalledWith([
      '/admin-dashboard/accounts'
    ]);
  });

  // =====================
  // EDIT NAVIGATION
  // =====================
  it('should navigate to edit page', () => {

    component.account = {
      accountNumber: '999999'
    };

    component.edit();

    expect(routerSpy.navigate).toHaveBeenCalledWith([
      '/admin-dashboard/accounts/edit',
      '999999'
    ]);
  });

});