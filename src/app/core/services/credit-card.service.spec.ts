import { TestBed } from '@angular/core/testing';
import {
  HttpClientTestingModule,
  HttpTestingController
} from '@angular/common/http/testing';

import { CreditCardService } from './credit-card.service';

describe('CreditCardService', () => {

  let service: CreditCardService;
  let httpMock: HttpTestingController;

  const baseUrl =
    'http://localhost:8080/credit-card/credit-card';

  beforeEach(() => {

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule]
    });

    service = TestBed.inject(CreditCardService);

    httpMock = TestBed.inject(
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

    expect(service).toBeTruthy();

  });

  // =========================
  // PAY BILL
  // =========================

  it('should pay bill', () => {

    const amount = 5000;

    const mockResponse = {
      message: 'Bill Paid Successfully'
    };

    service.payBill(amount)
      .subscribe((res) => {

        expect(res).toEqual(
          mockResponse
        );

      });

    const req = httpMock.expectOne(
      `${baseUrl}/user/pay?amount=${amount}`
    );

    expect(req.request.method)
      .toBe('PUT');

    req.flush(mockResponse);

  });

  // =========================
  // MAKE TRANSACTION
  // =========================

  it('should make transaction', () => {

    const transactionData = {
      amount: 1000,
      merchant: 'Amazon'
    };

    service.makeTransaction(
      transactionData
    ).subscribe((res) => {

      expect(res).toBe(
        'Transaction Successful'
      );

    });

    const req = httpMock.expectOne(
      `${baseUrl}/user/transaction`
    );

    expect(req.request.method)
      .toBe('POST');

    expect(req.request.body)
      .toEqual(transactionData);

    req.flush(
      'Transaction Successful'
    );

  });

  // =========================
  // GET USER TRANSACTIONS
  // =========================

  it('should get user transactions', () => {

    const mockTransactions = [
      { amount: 1000 },
      { amount: 2000 }
    ];

    service.getTransactions()
      .subscribe((res) => {

        expect(res.length)
          .toBe(2);

        expect(res)
          .toEqual(mockTransactions);

      });

    const req = httpMock.expectOne(
      `${baseUrl}/user/transactions`
    );

    expect(req.request.method)
      .toBe('GET');

    req.flush(mockTransactions);

  });

  // =========================
  // GET BILL
  // =========================

  it('should get bill', () => {

    const mockBill = {
      totalDue: 5000
    };

    service.getBill()
      .subscribe((res) => {

        expect(res)
          .toEqual(mockBill);

      });

    const req = httpMock.expectOne(
      `${baseUrl}/user/bill`
    );

    expect(req.request.method)
      .toBe('GET');

    req.flush(mockBill);

  });

  // =========================
  // GET USER CARDS
  // =========================

  it('should get cards', () => {

    const mockCards = [
      { cardNumber: '1111' },
      { cardNumber: '2222' }
    ];

    service.getCards()
      .subscribe((res) => {

        expect(res.length)
          .toBe(2);

        expect(res)
          .toEqual(mockCards);

      });

    const req = httpMock.expectOne(
      `${baseUrl}/user/cards`
    );

    expect(req.request.method)
      .toBe('GET');

    req.flush(mockCards);

  });

  // =========================
  // GET ALL ADMIN TRANSACTIONS
  // =========================

  it('should get all admin transactions', () => {

    const mockTransactions = [
      { id: 1 },
      { id: 2 }
    ];

    service.getAllTransactionsAdmin()
      .subscribe((res) => {

        expect(res.length)
          .toBe(2);

        expect(res)
          .toEqual(mockTransactions);

      });

    const req = httpMock.expectOne(
      `${baseUrl}/admin/transactions`
    );

    expect(req.request.method)
      .toBe('GET');

    req.flush(mockTransactions);

  });

  // =========================
  // BLOCK CARD
  // =========================

  it('should block card', () => {

    const id = 1;

    const mockResponse = {
      message: 'Card Blocked'
    };

    service.blockCard(id)
      .subscribe((res) => {

        expect(res)
          .toEqual(mockResponse);

      });

    const req = httpMock.expectOne(
      `${baseUrl}/admin/block/${id}`
    );

    expect(req.request.method)
      .toBe('POST');

    req.flush(mockResponse);

  });

  // =========================
  // UNBLOCK CARD
  // =========================

  it('should unblock card', () => {

    const id = 1;

    const mockResponse = {
      message: 'Card Unblocked'
    };

    service.unblockCard(id)
      .subscribe((res) => {

        expect(res)
          .toEqual(mockResponse);

      });

    const req = httpMock.expectOne(
      `${baseUrl}/admin/unblock/${id}`
    );

    expect(req.request.method)
      .toBe('POST');

    req.flush(mockResponse);

  });

  // =========================
  // APPROVE CARD
  // =========================

  it('should approve card', () => {

    const id = 1;

    const mockResponse = {
      message: 'Card Approved'
    };

    service.approveCard(id)
      .subscribe((res) => {

        expect(res)
          .toEqual(mockResponse);

      });

    const req = httpMock.expectOne(
      `${baseUrl}/manager/approve/${id}`
    );

    expect(req.request.method)
      .toBe('POST');

    req.flush(mockResponse);

  });

  // =========================
  // REJECT CARD
  // =========================

  it('should reject card', () => {

    const id = 1;

    const mockResponse = {
      message: 'Card Rejected'
    };

    service.rejectCard(id)
      .subscribe((res) => {

        expect(res)
          .toEqual(mockResponse);

      });

    const req = httpMock.expectOne(
      `${baseUrl}/manager/reject/${id}`
    );

    expect(req.request.method)
      .toBe('POST');

    req.flush(mockResponse);

  });

  // =========================
  // SET CARD PIN
  // =========================

  it('should set card pin', () => {

    const cardNumber =
      '1234567890123456';

    const pinData = {
      pin: '1234',
      confirmPin: '1234'
    };

    service.setPin(
      cardNumber,
      pinData
    ).subscribe((res) => {

      expect(res).toBe(
        'PIN created successfully'
      );

    });

    const req = httpMock.expectOne(
      `${baseUrl}/user/set-pin/${cardNumber}`
    );

    expect(req.request.method)
      .toBe('POST');

    expect(req.request.body)
      .toEqual(pinData);

    req.flush(
      'PIN created successfully'
    );

  });

  // =========================
  // REQUEST CREDIT CARD
  // =========================

  it('should request credit card', () => {

    const type = 'VISA';

    const mockResponse = {
      message: 'Request Submitted'
    };

    service.requestCard(type)
      .subscribe((res) => {

        expect(res)
          .toEqual(mockResponse);

      });

    const req = httpMock.expectOne(
      `${baseUrl}/user/request`
    );

    expect(req.request.method)
      .toBe('POST');

    expect(req.request.body)
      .toEqual({ type });

    req.flush(mockResponse);

  });

});