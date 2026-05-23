import { TestBed } from '@angular/core/testing';

import {
  HttpClientTestingModule,
  HttpTestingController
} from '@angular/common/http/testing';

import { AccountService } from './account.service';

describe('AccountService', () => {

  let service: AccountService;

  let httpMock:
    HttpTestingController;

  const baseUrl =
    'http://localhost:8080/accounts/accounts';

  beforeEach(() => {

    TestBed.configureTestingModule({

      imports: [
        HttpClientTestingModule
      ]

    });

    service =
      TestBed.inject(AccountService);

    httpMock =
      TestBed.inject(
        HttpTestingController
      );

  });

  afterEach(() => {

    httpMock.verify();

  });

  // =========================
  // SERVICE CREATION
  // =========================

  it('should create service', () => {

    expect(service)
      .toBeTruthy();

  });

  // =========================
  // GET MY ACCOUNT
  // =========================

  it('should get current user account', () => {

    const mockResponse = {

      accountNumber: '1234567890',

      balance: 5000

    };

    service.getMyAccount()
      .subscribe(res => {

        expect(res)
          .toEqual(mockResponse);

      });

    const req =
      httpMock.expectOne(
        `${baseUrl}/user/me`
      );

    expect(req.request.method)
      .toBe('GET');

    req.flush(mockResponse);

  });

  // =========================
  // GET ALL ACCOUNTS
  // =========================

  it('should get all accounts', () => {

    const mockAccounts = [

      {
        accountNumber: '1111'
      },

      {
        accountNumber: '2222'
      }

    ];

    service.getAllAccounts()
      .subscribe(res => {

        expect(res.length)
          .toBe(2);

        expect(res)
          .toEqual(mockAccounts);

      });

    const req =
      httpMock.expectOne(
        `${baseUrl}/admin`
      );

    expect(req.request.method)
      .toBe('GET');

    req.flush(mockAccounts);

  });

  // =========================
  // GET ACCOUNT BY NUMBER
  // =========================

  it('should get account by account number', () => {

    const accountNumber =
      '123456';

    const mockAccount = {

      accountNumber: '123456',

      balance: 7000

    };

    service.getAccount(accountNumber)
      .subscribe(res => {

        expect(res)
          .toEqual(mockAccount);

      });

    const req =
      httpMock.expectOne(
        `${baseUrl}/admin/user/${accountNumber}`
      );

    expect(req.request.method)
      .toBe('GET');

    req.flush(mockAccount);

  });

  // =========================
  // CREATE ACCOUNT
  // =========================

  it('should create account', () => {

    const accountData = {

      accountType: 'SAVINGS',

      balance: 1000

    };

    service.createAccount(accountData)
      .subscribe(res => {

        expect(res)
          .toEqual(accountData);

      });

    const req =
      httpMock.expectOne(
        `${baseUrl}/admin`
      );

    expect(req.request.method)
      .toBe('POST');

    expect(req.request.body)
      .toEqual(accountData);

    req.flush(accountData);

  });

  // =========================
  // UPDATE ACCOUNT
  // =========================

  it('should update account', () => {

    const accountNumber =
      '999999';

    const updatedData = {

      balance: 9000

    };

    service.updateAccount(
      accountNumber,
      updatedData
    ).subscribe(res => {

      expect(res)
        .toEqual(updatedData);

    });

    const req =
      httpMock.expectOne(
        `${baseUrl}/admin/${accountNumber}`
      );

    expect(req.request.method)
      .toBe('PUT');

    expect(req.request.body)
      .toEqual(updatedData);

    req.flush(updatedData);

  });

  // =========================
  // DELETE ACCOUNT
  // =========================

  it('should delete account', () => {

    const accountNumber =
      '888888';

    service.deleteAccount(accountNumber)
      .subscribe(res => {

        expect(res)
          .toBe(
            'Deleted Successfully'
          );

      });

    const req =
      httpMock.expectOne(
        `${baseUrl}/admin/${accountNumber}`
      );

    expect(req.request.method)
      .toBe('DELETE');

    req.flush(
      'Deleted Successfully'
    );

  });

  // =========================
  // GET ACCOUNTS BY USER
  // =========================

  it('should get accounts by user id', () => {

    const userId = 1;

    const mockAccounts = [

      {
        accountNumber: '11111',
        balance: 5000
      },

      {
        accountNumber: '22222',
        balance: 7000
      }

    ];

    service.getAccountsByUser(userId)
      .subscribe(res => {

        expect(res.length)
          .toBe(2);

        expect(res)
          .toEqual(mockAccounts);

      });

    const req =
      httpMock.expectOne(
        `${baseUrl}/manager/user/${userId}`
      );

    expect(req.request.method)
      .toBe('GET');

    req.flush(mockAccounts);

  });

});