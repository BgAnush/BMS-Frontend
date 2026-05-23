import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';

import { AccountListComponent } from './account-list';

import { AccountService } from '../../../../../core/services/account.service';

import { Router } from '@angular/router';

import { of, throwError } from 'rxjs';

describe('AccountListComponent', () => {

  let component: AccountListComponent;

  let fixture: ComponentFixture<AccountListComponent>;

  let accountServiceSpy: jasmine.SpyObj<AccountService>;

  let routerSpy: jasmine.SpyObj<Router>;

  beforeEach(async () => {

    accountServiceSpy = jasmine.createSpyObj(
      'AccountService',
      [
        'getAllAccounts',
        'deleteAccount'
      ]
    );

    routerSpy = jasmine.createSpyObj(
      'Router',
      ['navigate']
    );

    await TestBed.configureTestingModule({

      imports: [AccountListComponent],

      providers: [
        {
          provide: AccountService,
          useValue: accountServiceSpy
        },
        {
          provide: Router,
          useValue: routerSpy
        }
      ]

    }).compileComponents();

    fixture = TestBed.createComponent(
      AccountListComponent
    );

    component = fixture.componentInstance;

  });

  // =========================
  // COMPONENT CREATION
  // =========================

  it('should create component', () => {

    expect(component).toBeTruthy();

  });

  // =========================
  // LOAD ACCOUNTS SUCCESS
  // =========================

  it('should load accounts successfully', () => {

    const mockAccounts = [
      {
        accountNumber: '123',
        accType: 'Savings'
      },
      {
        accountNumber: '456',
        accType: 'Current'
      }
    ];

    accountServiceSpy.getAllAccounts
      .and.returnValue(of(mockAccounts));

    component.loadAccounts();

    expect(component.accounts.length)
      .toBe(2);

    expect(component.filteredAccounts.length)
      .toBe(2);

    expect(component.loading)
      .toBeFalse();

  });

  // =========================
  // LOAD ACCOUNTS ERROR
  // =========================

  it('should handle load accounts error', () => {

    accountServiceSpy.getAllAccounts
      .and.returnValue(
        throwError(() => new Error('API Error'))
      );

    spyOn(component, 'showToast');

    component.loadAccounts();

    expect(component.loading)
      .toBeFalse();

    expect(component.showToast)
      .toHaveBeenCalledWith(
        'Failed to load accounts. Please try again.',
        'error'
      );

  });

  // =========================
  // SEARCH FILTER
  // =========================

  it('should filter accounts by search term', () => {

    component.accounts = [
      {
        accountNumber: '111',
        accType: 'Savings',
        branchLocation: 'Bangalore'
      },
      {
        accountNumber: '222',
        accType: 'Current',
        branchLocation: 'Mysore'
      }
    ];

    component.searchTerm = '111';

    component.applyFilters();

    expect(component.filteredAccounts.length)
      .toBe(1);

  });

  // =========================
  // FILTER TYPE
  // =========================

  it('should filter accounts by type', () => {

    component.accounts = [
      {
        accountNumber: '111',
        accType: 'Savings'
      },
      {
        accountNumber: '222',
        accType: 'Current'
      }
    ];

    component.filterType = 'Savings';

    component.applyFilters();

    expect(component.filteredAccounts.length)
      .toBe(1);

    expect(component.filteredAccounts[0].accType)
      .toBe('Savings');

  });

  // =========================
  // CLEAR FILTERS
  // =========================

  it('should clear filters', () => {

    spyOn(component, 'showToast');

    component.searchTerm = 'abc';

    component.filterType = 'Savings';

    component.clearFilters();

    expect(component.searchTerm)
      .toBe('');

    expect(component.filterType)
      .toBe('all');

    expect(component.showToast)
      .toHaveBeenCalled();

  });

  // =========================
  // VIEW ACCOUNT
  // =========================

  it('should open view modal', () => {

    const acc = {
      accountNumber: '123'
    };

    component.view(acc);

    expect(component.selectedAccount)
      .toEqual(acc);

    expect(component.modalMode)
      .toBe('view');

    expect(component.showModal)
      .toBeTrue();

  });

  // =========================
  // EDIT ACCOUNT
  // =========================

  it('should navigate to edit page', () => {

    const acc = {
      accountNumber: '123'
    };

    component.edit(acc);

    expect(routerSpy.navigate)
      .toHaveBeenCalledWith([
        '/admin-dashboard/accounts/edit',
        '123'
      ]);

  });

  // =========================
  // CONFIRM DELETE
  // =========================

  it('should open delete modal', () => {

    const acc = {
      accountNumber: '123'
    };

    component.confirmDelete(acc);

    expect(component.selectedAccount)
      .toEqual(acc);

    expect(component.modalMode)
      .toBe('delete');

    expect(component.showModal)
      .toBeTrue();

  });

  // =========================
  // DELETE ACCOUNT SUCCESS
  // =========================

  it('should delete account successfully', () => {

    const acc = {
      accountNumber: '123'
    };

    component.selectedAccount = acc;

    component.accounts = [acc];

    accountServiceSpy.deleteAccount
      .and.returnValue(of('Deleted'));

    spyOn(component, 'showToast');

    component.deleteAccount();

    expect(component.accounts.length)
      .toBe(0);

    expect(component.loading)
      .toBeFalse();

    expect(component.showToast)
      .toHaveBeenCalled();

  });

  // =========================
  // DELETE ACCOUNT ERROR
  // =========================

  it('should handle delete error', () => {

    const acc = {
      accountNumber: '123'
    };

    component.selectedAccount = acc;

    accountServiceSpy.deleteAccount
      .and.returnValue(
        throwError(() => new Error('Delete Error'))
      );

    spyOn(component, 'showToast');

    component.deleteAccount();

    expect(component.loading)
      .toBeFalse();

    expect(component.showToast)
      .toHaveBeenCalledWith(
        'Failed to delete account. Please try again.',
        'error'
      );

  });

  // =========================
  // CLOSE MODAL
  // =========================

  it('should close modal', () => {

    component.showModal = true;

    component.selectedAccount = {
      accountNumber: '123'
    };

    component.closeModal();

    expect(component.showModal)
      .toBeFalse();

    expect(component.selectedAccount)
      .toBeNull();

  });

  // =========================
  // STATUS CLASS
  // =========================

  it('should return active status class', () => {

    expect(
      component.getStatusClass(true)
    ).toBe('status-active');

  });

  it('should return inactive status class', () => {

    expect(
      component.getStatusClass(false)
    ).toBe('status-inactive');

  });

  // =========================
  // ACCOUNT TYPE CLASS
  // =========================

  it('should return account type class', () => {

    expect(
      component.getAccountTypeClass('Savings')
    ).toBe('account-type-savings');

  });

  // =========================
  // FORMAT CURRENCY
  // =========================

  it('should format currency correctly', () => {

    const result =
      component.formatCurrency(5000);

    expect(result)
      .toContain('5,000');

  });

  // =========================
  // REFRESH ACCOUNTS
  // =========================

  it('should refresh accounts', () => {

    spyOn(component, 'loadAccounts');

    spyOn(component, 'showToast');

    component.refreshAccounts();

    expect(component.loadAccounts)
      .toHaveBeenCalled();

    expect(component.showToast)
      .toHaveBeenCalledWith(
        'Refreshing accounts...',
        'info'
      );

  });

  // =========================
  // TOAST AUTO HIDE
  // =========================

  it('should auto hide toast', fakeAsync(() => {

    component.showToast(
      'Success',
      'success'
    );

    expect(component.toastMessage)
      .toBe('Success');

    tick(3000);

    expect(component.toastMessage)
      .toBe('');

  }));

});