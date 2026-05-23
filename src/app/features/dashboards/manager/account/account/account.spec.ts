import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ActivatedRoute, convertToParamMap } from '@angular/router';

import { of, throwError } from 'rxjs';

import { AccountComponent } from './account';

import { AccountService } from '../../../../../core/services/account.service';

describe('AccountComponent', () => {

  let component: AccountComponent;

  let fixture: ComponentFixture<AccountComponent>;

  let accountServiceSpy: jasmine.SpyObj<AccountService>;

  beforeEach(async () => {

    accountServiceSpy = jasmine.createSpyObj(
      'AccountService',
      ['getAccountsByUser']
    );

    await TestBed.configureTestingModule({

      imports: [AccountComponent],

      providers: [

        {
          provide: AccountService,
          useValue: accountServiceSpy
        },

        {
          provide: ActivatedRoute,
          useValue: {
            paramMap: of(
              convertToParamMap({
                userId: '1'
              })
            )
          }
        }

      ]

    }).compileComponents();

    fixture = TestBed.createComponent(
      AccountComponent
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

  it('should load accounts successfully', (done) => {

    const mockAccounts = [
      {
        accountNumber: '111'
      },
      {
        accountNumber: '222'
      }
    ];

    accountServiceSpy.getAccountsByUser
      .and.returnValue(of(mockAccounts));

    component.ngOnInit();

    component.accounts$.subscribe(accounts => {

      expect(accounts.length).toBe(2);

      expect(component.loading)
        .toBeFalse();

      expect(component.errorMsg)
        .toBe('');

      done();

    });

  });

  // =========================
  // INVALID USER ID
  // =========================

  it('should return empty array for invalid userId', (done) => {

    const route = TestBed.inject(
      ActivatedRoute
    ) as any;

    route.paramMap = of(
      convertToParamMap({
        userId: ':userId'
      })
    );

    component.ngOnInit();

    component.accounts$.subscribe(accounts => {

      expect(accounts).toEqual([]);

      done();

    });

  });

  // =========================
  // NULL USER ID
  // =========================

  it('should return empty array for null userId', (done) => {

    const route = TestBed.inject(
      ActivatedRoute
    ) as any;

    route.paramMap = of(
      convertToParamMap({})
    );

    component.ngOnInit();

    component.accounts$.subscribe(accounts => {

      expect(accounts).toEqual([]);

      done();

    });

  });

  // =========================
  // API ERROR HANDLING
  // =========================

  it('should handle API error properly', (done) => {

    accountServiceSpy.getAccountsByUser
      .and.returnValue(
        throwError(() => new Error('API Error'))
      );

    spyOn(console, 'error');

    component.ngOnInit();

    component.accounts$.subscribe(accounts => {

      expect(accounts).toEqual([]);

      expect(component.loading)
        .toBeFalse();

      expect(component.errorMsg)
        .toBe(
          'Failed to load accounts. Please try again.'
        );

      expect(console.error)
        .toHaveBeenCalled();

      done();

    });

  });

  // =========================
  // SERVICE CALLED WITH USER ID
  // =========================

  it('should call service with correct user id', (done) => {

    accountServiceSpy.getAccountsByUser
      .and.returnValue(of([]));

    component.ngOnInit();

    component.accounts$.subscribe(() => {

      expect(
        accountServiceSpy.getAccountsByUser
      ).toHaveBeenCalledWith(1);

      done();

    });

  });

});