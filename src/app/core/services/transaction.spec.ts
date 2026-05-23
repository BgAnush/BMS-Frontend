import { TestBed } from '@angular/core/testing';
import {
  HttpClientTestingModule,
  HttpTestingController
} from '@angular/common/http/testing';

import { TransactionService } from './transaction.service';

describe('TransactionService', () => {

  let service: TransactionService;
  let httpMock: HttpTestingController;

  const baseUrl =
    'http://localhost:8080/transactions/transactions';

  beforeEach(() => {

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule]
    });

    service = TestBed.inject(TransactionService);

    httpMock = TestBed.inject(HttpTestingController);

    sessionStorage.setItem('userId', '101');

  });

  afterEach(() => {

    httpMock.verify();

    sessionStorage.clear();

  });

  // =========================
  // SERVICE CREATION
  // =========================

  it('should create service', () => {

    expect(service).toBeTruthy();

  });

  // =========================
  // GET MY TRANSACTIONS
  // =========================

  it('should get my transactions', () => {

    const mockTransactions = [
      { id: 1, amount: 500 },
      { id: 2, amount: 1000 }
    ];

    service.getMyTransactions()
      .subscribe(res => {

        expect(res.length).toBe(2);

        expect(res).toEqual(mockTransactions);

      });

    const req = httpMock.expectOne(
      `${baseUrl}/user/me`
    );

    expect(req.request.method).toBe('GET');

    expect(
      req.request.headers.get('X-User-Id')
    ).toBe('101');

    req.flush(mockTransactions);

  });

  // =========================
  // DEPOSIT
  // =========================

  it('should deposit amount', () => {

    const amount = 5000;

    service.deposit(amount)
      .subscribe(res => {

        expect(res).toBe(
          'Deposit Successful'
        );

      });

    const req = httpMock.expectOne(
      `${baseUrl}/user/deposit`
    );

    expect(req.request.method).toBe('POST');

    expect(req.request.body).toEqual({
      amount
    });

    expect(
      req.request.headers.get('X-User-Id')
    ).toBe('101');

    req.flush('Deposit Successful');

  });

  // =========================
  // WITHDRAW
  // =========================

  it('should withdraw amount', () => {

    const amount = 2000;

    service.withdraw(amount)
      .subscribe(res => {

        expect(res).toBe(
          'Withdraw Successful'
        );

      });

    const req = httpMock.expectOne(
      `${baseUrl}/user/withdraw`
    );

    expect(req.request.method).toBe('POST');

    expect(req.request.body).toEqual({
      amount
    });

    expect(
      req.request.headers.get('X-User-Id')
    ).toBe('101');

    req.flush('Withdraw Successful');

  });

  // =========================
  // TRANSFER
  // =========================

  it('should transfer money', () => {

    const targetAccountNumber =
      '1234567890';

    const amount = 3000;

    service.transfer(
      targetAccountNumber,
      amount
    ).subscribe(res => {

      expect(res).toBe(
        'Transfer Successful'
      );

    });

    const req = httpMock.expectOne(
      `${baseUrl}/user/transfer`
    );

    expect(req.request.method).toBe('POST');

    expect(req.request.body).toEqual({
      targetAccountNumber,
      amount
    });

    expect(
      req.request.headers.get('X-User-Id')
    ).toBe('101');

    req.flush('Transfer Successful');

  });

  // =========================
  // GET ALL TRANSACTIONS
  // =========================

  it('should get all transactions', () => {

    const mockTransactions = [
      { id: 1 },
      { id: 2 }
    ];

    service.getAllTransactions()
      .subscribe(res => {

        expect(res.length).toBe(2);

        expect(res).toEqual(mockTransactions);

      });

    const req = httpMock.expectOne(
      `${baseUrl}/admin`
    );

    expect(req.request.method).toBe('GET');

    req.flush(mockTransactions);

  });

  // =========================
  // GET TRANSACTIONS BY ACCOUNT
  // =========================

  it('should get transactions by account', () => {

    const accountNumber =
      'ACC123456';

    const mockTransactions = [
      { id: 1 },
      { id: 2 }
    ];

    service.getTransactionsByAccount(
      accountNumber
    ).subscribe(res => {

      expect(res.length).toBe(2);

      expect(res).toEqual(mockTransactions);

    });

    const req = httpMock.expectOne(
      `${baseUrl}/admin/${accountNumber}`
    );

    expect(req.request.method).toBe('GET');

    req.flush(mockTransactions);

  });

});