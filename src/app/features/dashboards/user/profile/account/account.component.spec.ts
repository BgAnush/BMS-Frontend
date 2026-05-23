import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { AccountComponent } from './account';
import { UserService } from '../../../../../core/services/user.service';
import { Router, NavigationEnd } from '@angular/router';
import { ChangeDetectorRef } from '@angular/core';
import { of, throwError, Subject } from 'rxjs';

describe('AccountComponent', () => {
  let component: AccountComponent;
  let fixture: ComponentFixture<AccountComponent>;

  let userSpy: jasmine.SpyObj<UserService>;
  let routerSpy: jasmine.SpyObj<Router>;
  let cdrSpy: jasmine.SpyObj<ChangeDetectorRef>;

  // 🔥 Router event stream mock
  const routerEvents$ = new Subject<any>();

  beforeEach(async () => {
    userSpy = jasmine.createSpyObj('UserService', ['getMyAccount']);
    routerSpy = jasmine.createSpyObj('Router', [], {
      events: routerEvents$
    });
    cdrSpy = jasmine.createSpyObj('ChangeDetectorRef', ['detectChanges']);

    await TestBed.configureTestingModule({
      imports: [AccountComponent],
      providers: [
        { provide: UserService, useValue: userSpy },
        { provide: Router, useValue: routerSpy },
        { provide: ChangeDetectorRef, useValue: cdrSpy }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(AccountComponent);
    component = fixture.componentInstance;
  });

  // =========================
  // CREATE
  // =========================
  it('should create component', () => {
    userSpy.getMyAccount.and.returnValue(of<any>({ cardNumber: '1234567890123456' }));
    expect(component).toBeTruthy();
  });

  // =========================
  // LOAD ERROR
  // =========================
  it('should handle account load error', fakeAsync(() => {
    userSpy.getMyAccount.and.returnValue(
      throwError(() => new Error('API Error'))
    );

    component.loadAccount();
    tick();

    expect(component.errorMsg).toBe('Failed to load account details');
    expect(component.loading).toBeFalse();
  }));

  // =========================
  // TOGGLE CARD NUMBER
  // =========================
  it('should toggle card visibility', () => {
    const initial = component.showCardNumber;

    component.toggleCardNumber();

    expect(component.showCardNumber).toBe(!initial);
  });

  // =========================
  // MASKED CARD NUMBER
  // =========================
  it('should return masked card number correctly', () => {
    component.account = { cardNumber: '1234567890123456' };

    const result = component.maskedCardNumber;

    expect(result).toBe('•••• •••• •••• 3456');
  });

  it('should return default mask when card is missing', () => {
    component.account = {};

    const result = component.maskedCardNumber;

    expect(result).toBe('•••• •••• •••• ••••');
  });

  // =========================
  // CLIPBOARD
  // =========================
  it('should copy text to clipboard', fakeAsync(() => {
    spyOn(navigator.clipboard, 'writeText').and.returnValue(Promise.resolve());

    component.copyToClipboard('1234');

    tick();

    expect(navigator.clipboard.writeText).toHaveBeenCalledWith('1234');
  }));

});