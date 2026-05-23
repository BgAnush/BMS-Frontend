import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { AccountEdit } from './account-edit';
import { ActivatedRoute, Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { AccountService } from '../../../../../core/services/account.service';

describe('AccountEdit', () => {
  let component: AccountEdit;
  let fixture: ComponentFixture<AccountEdit>;

  let serviceSpy: jasmine.SpyObj<AccountService>;
  let routerSpy: jasmine.SpyObj<Router>;

  beforeEach(async () => {

    serviceSpy = jasmine.createSpyObj('AccountService', [
      'getAccount',
      'updateAccount'
    ]);

    routerSpy = jasmine.createSpyObj('Router', ['navigate']);

    await TestBed.configureTestingModule({
      imports: [AccountEdit],
      providers: [
        { provide: AccountService, useValue: serviceSpy },
        { provide: Router, useValue: routerSpy },
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              paramMap: {
                get: () => '12345'
              }
            }
          }
        }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(AccountEdit);
    component = fixture.componentInstance;
  });

  // =========================
  // CREATE TEST
  // =========================
  it('should create', () => {
    expect(component).toBeTruthy();
  });

  // =========================
  // LOAD ACCOUNT SUCCESS
  // =========================
  it('should load account on init', fakeAsync(() => {

    serviceSpy.getAccount.and.returnValue(
      of({ accountNumber: '12345', balance: 1000 } as any)
    );

    fixture.detectChanges(); // triggers ngOnInit
    tick();

    expect(component.account.accountNumber).toBe('12345');
    expect(component.loading).toBeFalse();
  }));

  // =========================
  // LOAD ACCOUNT FAILURE
  // =========================
  it('should handle account load error', fakeAsync(() => {

    serviceSpy.getAccount.and.returnValue(
      throwError(() => new Error('not found'))
    );

    fixture.detectChanges();
    tick();

    expect(component.errorMsg).toContain('Could not find account');
    expect(component.loading).toBeFalse();
  }));

  // =========================
  // UPDATE ACCOUNT SUCCESS
  // =========================
  it('should update account successfully', fakeAsync(() => {

    component.account = {
      accountNumber: '12345',
      balance: 2000
    };

    serviceSpy.updateAccount.and.returnValue(of({} as any));

    spyOn(window, 'setTimeout').and.callFake((fn: any) => fn());

    component.updateAccount();
    tick();

    expect(serviceSpy.updateAccount).toHaveBeenCalledWith(
      '12345',
      component.account
    );

    expect(component.successMsg).toBe('Account updated successfully!');
  }));

  // =========================
  // UPDATE ACCOUNT FAILURE
  // =========================
  it('should handle update failure', () => {

    component.account = { accountNumber: '12345' };

    serviceSpy.updateAccount.and.returnValue(
      throwError(() => new Error('update failed'))
    );

    component.updateAccount();

    expect(component.errorMsg).toBe('Update failed.');
  });

  // =========================
  // CANCEL NAVIGATION
  // =========================
  it('should navigate on cancel', () => {

    component.cancel();

    expect(routerSpy.navigate).toHaveBeenCalledWith([
      '/admin-dashboard/accounts'
    ]);
  });

});