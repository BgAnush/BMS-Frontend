import { TestBed } from '@angular/core/testing';

import {
  HttpClientTestingModule,
  HttpTestingController
} from '@angular/common/http/testing';

import { LoanService } from './loan.service';

describe('LoanService', () => {

  let service: LoanService;

  let httpMock: HttpTestingController;

  const baseUrl =
    'http://localhost:8080/loan/loan';

  beforeEach(() => {

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule]
    });

    service = TestBed.inject(LoanService);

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
  // APPLY LOAN
  // =========================

  it('should apply for loan', () => {

    const loanData = {
      amount: 500000,
      tenure: 24
    };

    service.applyLoan(loanData)
      .subscribe((res) => {

        expect(res)
          .toEqual(loanData);

      });

    const req = httpMock.expectOne(
      `${baseUrl}/user/apply`
    );

    expect(req.request.method)
      .toBe('POST');

    expect(req.request.body)
      .toEqual(loanData);

    req.flush(loanData);

  });

  // =========================
  // GET MY LOANS
  // =========================

  it('should get user loans', () => {

    const mockLoans = [
      { loanNumber: 'LN001' },
      { loanNumber: 'LN002' }
    ];

    service.getMyLoans()
      .subscribe((res) => {

        expect(res.length)
          .toBe(2);

        expect(res)
          .toEqual(mockLoans);

      });

    const req = httpMock.expectOne(
      `${baseUrl}/user/my-loans`
    );

    expect(req.request.method)
      .toBe('GET');

    req.flush(mockLoans);

  });

  // =========================
  // CLOSE LOAN
  // =========================

  it('should close loan', () => {

    const loanNumber = 'LN001';

    service.closeLoan(loanNumber)
      .subscribe((res) => {

        expect(res).toBe(
          'Loan Closed Successfully'
        );

      });

    const req = httpMock.expectOne(
      `${baseUrl}/user/close/${loanNumber}`
    );

    expect(req.request.method)
      .toBe('PUT');

    req.flush(
      'Loan Closed Successfully'
    );

  });

  // =========================
  // PAY EMI
  // =========================

  it('should pay emi', () => {

    const loanNumber = 'LN001';

    const emiNumber = 1;

    const mockResponse = {
      message: 'EMI Paid'
    };

    service.payEmi(
      loanNumber,
      emiNumber
    ).subscribe((res) => {

      expect(res)
        .toEqual(mockResponse);

    });

    const req = httpMock.expectOne(
      `${baseUrl}/emi/user/pay/${loanNumber}/${emiNumber}`
    );

    expect(req.request.method)
      .toBe('POST');

    req.flush(mockResponse);

  });

  // =========================
  // GET USER EMIS
  // =========================

  it('should get user emis', () => {

    const loanNumber = 'LN001';

    const mockEmis = [
      { emiNumber: 1 },
      { emiNumber: 2 }
    ];

    service.getUserEmis(
      loanNumber
    ).subscribe((res) => {

      expect(res.length)
        .toBe(2);

      expect(res)
        .toEqual(mockEmis);

    });

    const req = httpMock.expectOne(
      `${baseUrl}/emi/user/${loanNumber}`
    );

    expect(req.request.method)
      .toBe('GET');

    req.flush(mockEmis);

  });

  // =========================
  // GET CURRENT EMIS
  // =========================

  it('should get current emis', () => {

    const mockCurrentEmis = [
      { emiNumber: 1 }
    ];

    service.getCurrentEmis()
      .subscribe((res) => {

        expect(res.length)
          .toBe(1);

        expect(res)
          .toEqual(mockCurrentEmis);

      });

    const req = httpMock.expectOne(
      `${baseUrl}/emi/user/current`
    );

    expect(req.request.method)
      .toBe('GET');

    req.flush(mockCurrentEmis);

  });

  // =========================
  // GET PENDING LOANS
  // =========================

  it('should get pending loans', () => {

    const mockLoans = [
      { loanNumber: 'LN001' }
    ];

    service.getPendingLoans()
      .subscribe((res) => {

        expect(res.length)
          .toBe(1);

        expect(res)
          .toEqual(mockLoans);

      });

    const req = httpMock.expectOne(
      `${baseUrl}/manager/pending`
    );

    expect(req.request.method)
      .toBe('GET');

    req.flush(mockLoans);

  });

  // =========================
  // APPROVE LOAN
  // =========================

  it('should approve loan', () => {

    const loanNumber = 'LN001';

    const mockResponse = {
      message: 'Loan Approved'
    };

    service.approveLoan(
      loanNumber
    ).subscribe((res) => {

      expect(res)
        .toEqual(mockResponse);

    });

    const req = httpMock.expectOne(
      `${baseUrl}/manager/approve/${loanNumber}`
    );

    expect(req.request.method)
      .toBe('PUT');

    req.flush(mockResponse);

  });

  // =========================
  // REJECT LOAN
  // =========================

  it('should reject loan', () => {

    const loanNumber = 'LN001';

    const mockResponse = {
      message: 'Loan Rejected'
    };

    service.rejectLoan(
      loanNumber
    ).subscribe((res) => {

      expect(res)
        .toEqual(mockResponse);

    });

    const req = httpMock.expectOne(
      `${baseUrl}/manager/reject/${loanNumber}`
    );

    expect(req.request.method)
      .toBe('PUT');

    req.flush(mockResponse);

  });

  // =========================
  // GET ALL LOANS
  // =========================

  it('should get all loans', () => {

    const mockLoans = [
      { loanNumber: 'LN001' },
      { loanNumber: 'LN002' }
    ];

    service.getAllLoans()
      .subscribe((res) => {

        expect(res.length)
          .toBe(2);

        expect(res)
          .toEqual(mockLoans);

      });

    const req = httpMock.expectOne(
      `${baseUrl}/admin/all`
    );

    expect(req.request.method)
      .toBe('GET');

    req.flush(mockLoans);

  });

  // =========================
  // DELETE LOAN
  // =========================

  it('should delete loan', () => {

    const loanNumber = 'LN001';

    const mockResponse = {
      message: 'Loan Deleted'
    };

    service.deleteLoan(
      loanNumber
    ).subscribe((res) => {

      expect(res)
        .toEqual(mockResponse);

    });

    const req = httpMock.expectOne(
      `${baseUrl}/admin/delete/${loanNumber}`
    );

    expect(req.request.method)
      .toBe('DELETE');

    req.flush(mockResponse);

  });

  // =========================
  // GET ALL EMIS
  // =========================

  it('should get all emis', () => {

    const mockEmis = [
      { emiNumber: 1 },
      { emiNumber: 2 }
    ];

    service.getAllEmis()
      .subscribe((res) => {

        expect(res.length)
          .toBe(2);

        expect(res)
          .toEqual(mockEmis);

      });

    const req = httpMock.expectOne(
      `${baseUrl}/emi/admin/all`
    );

    expect(req.request.method)
      .toBe('GET');

    req.flush(mockEmis);

  });

});