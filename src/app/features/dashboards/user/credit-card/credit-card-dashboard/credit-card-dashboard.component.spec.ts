import {
  ComponentFixture,
  TestBed,
  fakeAsync,
  tick
} from '@angular/core/testing';

import { RouterTestingModule } from '@angular/router/testing';

import {
  provideRouter,
  Router
} from '@angular/router';

import { of, throwError } from 'rxjs';

import { CreditCardDashboardComponent }
from './credit-card-dashboard';

import { CreditCardService }
from '../../../../../core/services/credit-card.service';

describe('CreditCardDashboardComponent', () => {

  let component: CreditCardDashboardComponent;

  let fixture:
    ComponentFixture<CreditCardDashboardComponent>;

  let serviceSpy:
    jasmine.SpyObj<CreditCardService>;

  let router: Router;

  beforeEach(async () => {

    serviceSpy =
      jasmine.createSpyObj(
        'CreditCardService',
        [
          'getCards',
          'getBill',
          'payBill',
          'setPin',
          'requestCard'
        ]
      );

    await TestBed.configureTestingModule({

      imports: [
        CreditCardDashboardComponent,
        RouterTestingModule
      ],

      providers: [
        provideRouter([]),
        {
          provide: CreditCardService,
          useValue: serviceSpy
        }
      ]

    }).compileComponents();

    fixture =
      TestBed.createComponent(
        CreditCardDashboardComponent
      );

    component =
      fixture.componentInstance;

    router =
      TestBed.inject(Router);
  });

  // =====================================================
  // COMPONENT CREATION
  // =====================================================

  it('should create component', () => {

    expect(component)
      .toBeTruthy();
  });

  // =====================================================
  // LOAD DATA SUCCESS
  // =====================================================

  it('should load cards and bill successfully',
    fakeAsync(() => {

    serviceSpy.getCards.and.returnValue(
      of([
        {
          cardNumber:
            '1234567890123456'
        }
      ] as any)
    );

    serviceSpy.getBill.and.returnValue(
      of({
        totalDue: 2000
      } as any)
    );

    fixture.detectChanges();

    tick();

    expect(component.cards.length)
      .toBe(1);

    expect(component.bill.totalDue)
      .toBe(2000);

    expect(component.bill.minimumDue)
      .toBe(500);

    expect(component.payAmount)
      .toBe(2000);

    expect(component.noCardsFound)
      .toBeFalse();
  }));

  // =====================================================
  // EMPTY CARD LIST
  // =====================================================

  it('should show fallback when no cards found',
    fakeAsync(() => {

    serviceSpy.getCards.and.returnValue(
      of([] as any)
    );

    serviceSpy.getBill.and.returnValue(
      of({
        totalDue: 1000
      } as any)
    );

    fixture.detectChanges();

    tick();

    expect(component.cards.length)
      .toBe(0);

    expect(component.noCardsFound)
      .toBeTrue();

    expect(component.toastMessage)
      .toContain('No credit cards found');
  }));

  // =====================================================
  // CARD LOAD ERROR
  // =====================================================

  it('should handle getCards error',
    fakeAsync(() => {

    serviceSpy.getCards.and.returnValue(
      throwError(() =>
        new Error('API ERROR')
      )
    );

    serviceSpy.getBill.and.returnValue(
      of({
        totalDue: 1000
      } as any)
    );

    fixture.detectChanges();

    tick();

    expect(component.cards.length)
      .toBe(0);

    expect(component.noCardsFound)
      .toBeTrue();

    expect(component.toastMessage)
      .toContain(
        'Unable to load cards'
      );
  }));

  // =====================================================
  // BILL LOAD ERROR
  // =====================================================

  it('should handle getBill error',
    fakeAsync(() => {

    serviceSpy.getCards.and.returnValue(
      of([] as any)
    );

    serviceSpy.getBill.and.returnValue(
      throwError(() =>
        new Error('Bill Error')
      )
    );

    fixture.detectChanges();

    tick();

    expect(component.bill)
      .toBeNull();

    expect(component.toastMessage)
      .toContain(
        'No billing information available'
      );
  }));

  // =====================================================
  // CALCULATE MINIMUM DUE
  // =====================================================

  it('should calculate minimum due correctly', () => {

    expect(
      component.calculateMinimumDue(500)
    ).toBe(500);

    expect(
      component.calculateMinimumDue(2000)
    ).toBe(500);

    expect(
      component.calculateMinimumDue(0)
    ).toBe(0);
  });

  // =====================================================
  // SELECT PAYMENT
  // =====================================================

  it('should set TOTAL payment amount', () => {

    component.bill = {
      totalDue: 5000,
      minimumDue: 1000
    };

    component.selectPayment('TOTAL');

    expect(component.payAmount)
      .toBe(5000);
  });

  it('should set MINIMUM payment amount', () => {

    component.bill = {
      totalDue: 5000,
      minimumDue: 1000
    };

    component.selectPayment('MINIMUM');

    expect(component.payAmount)
      .toBe(1000);
  });

  it('should reset CUSTOM payment amount', () => {

    component.bill = {
      totalDue: 5000,
      minimumDue: 1000
    };

    component.selectPayment('CUSTOM');

    expect(component.payAmount)
      .toBe(0);
  });


  // =========================
// PAYMENT SUCCESS
// =========================
it('should pay bill successfully', fakeAsync(() => {

  // Initial load
  serviceSpy.getCards.and.returnValue(of([
    {
      cardNumber: '1234567890123456'
    }
  ] as any));

  serviceSpy.getBill.and.returnValue(of({
    totalDue: 1000,
    remainingDue: 1000
  } as any));

  serviceSpy.payBill.and.returnValue(of({
    paidAmount: 500,
    remainingDue: 500
  } as any));

  fixture.detectChanges();
  tick();

  component.payAmount = 500;

  component.payCreditCardBill();
  tick();

  expect(serviceSpy.payBill).toHaveBeenCalledWith(500);

  expect(component.toastMessage)
    .toContain('Payment successful');

}));

// =========================
// REQUEST CARD SUCCESS
// =========================
it('should request new card successfully', fakeAsync(() => {

  // Initial load
  serviceSpy.getCards.and.returnValue(of([
    {
      cardNumber: '1234567890123456'
    }
  ] as any));

  serviceSpy.getBill.and.returnValue(of({
    totalDue: 0
  } as any));

  serviceSpy.requestCard.and.returnValue(of({
    cardNumber: '9999888877776666'
  } as any));

  fixture.detectChanges();
  tick();

  component.requestNewCard();
  tick();

  expect(serviceSpy.requestCard)
    .toHaveBeenCalled();

  expect(component.toastMessage)
    .toContain('Card requested successfully');

}));
 
  // =====================================================
  // INVALID PAYMENT
  // =====================================================

  it('should reject invalid payment amount', () => {

    component.payAmount = 0;

    component.payCreditCardBill();

    expect(component.toastMessage)
      .toContain(
        'Please enter valid amount'
      );
  });

  // =====================================================
  // EXCESS PAYMENT
  // =====================================================

  it('should reject amount exceeding remaining due', () => {

    component.bill = {
      remainingDue: 1000
    };

    component.payAmount = 2000;

    component.payCreditCardBill();

    expect(component.toastMessage)
      .toContain(
        'Amount exceeds remaining due'
      );
  });

  // =====================================================
  // PAYMENT FAILURE
  // =====================================================

  it('should handle payment failure',
    fakeAsync(() => {

    component.bill = {
      remainingDue: 1000
    };

    component.payAmount = 500;

    serviceSpy.payBill.and.returnValue(
      throwError(() =>
        new Error('Payment Failed')
      )
    );

    component.payCreditCardBill();

    tick();

    expect(component.toastMessage)
      .toContain('Payment failed');
  }));

  // =====================================================
  // PIN SUCCESS
  // =====================================================

  it('should set PIN successfully',
    fakeAsync(() => {

    serviceSpy.setPin.and.returnValue(
      of({} as any)
    );

    component.pinCardNumber =
      '1234567890';

    component.pin = '1234';

    component.confirmPin = '1234';

    component.setCardPin();

    tick();

    expect(serviceSpy.setPin)
      .toHaveBeenCalled();

    expect(component.toastMessage)
      .toContain(
        'PIN set successfully'
      );
  }));

  // =====================================================
  // PIN VALIDATION
  // =====================================================

  it('should reject invalid PIN length', () => {

    component.pinCardNumber =
      '123';

    component.pin = '12';

    component.confirmPin = '12';

    component.setCardPin();

    expect(component.toastMessage)
      .toContain(
        'PIN must be 4 digits'
      );
  });

  it('should reject mismatched PIN', () => {

    component.pinCardNumber =
      '123';

    component.pin = '1234';

    component.confirmPin = '9999';

    component.setCardPin();

    expect(component.toastMessage)
      .toContain(
        'PINs do not match'
      );
  });

  
  // =====================================================
  // CARD LIMIT REACHED
  // =====================================================

  it('should reject card request when limit reached', () => {

    component.isCardLimitReached =
      true;

    component.requestNewCard();

    expect(component.toastMessage)
      .toContain('Maximum');
  });

  // =====================================================
  // REQUEST CARD FAILURE
  // =====================================================

  it('should handle request card failure',
    fakeAsync(() => {

    serviceSpy.requestCard.and.returnValue(
      throwError(() =>
        new Error('Request Failed')
      )
    );

    component.requestNewCard();

    tick();

    expect(component.toastMessage)
      .toContain(
        'Card request failed'
      );
  }));

  // =====================================================
  // TOAST CLOSE
  // =====================================================

  it('should close toast', () => {

    component.showToast(
      'Hello',
      'success'
    );

    component.closeToast();

    expect(component.toastMessage)
      .toBe('');
  });

  // =====================================================
  // SIDEBAR TOGGLE
  // =====================================================

  it('should toggle sidebar', () => {

    component.sidebarCollapsed =
      false;

    component.toggleSidebar();

    expect(component.sidebarCollapsed)
      .toBeTrue();
  });

  // =====================================================
  // SHOW SECTION
  // =====================================================

  it('should change active section', () => {

    component.showSection(
      'payment'
    );

    expect(component.activeSection)
      .toBe('payment');
  });

  // =====================================================
  // MASK CARD NUMBER
  // =====================================================

  it('should mask card number', () => {

    const result =
      component.maskCardNumber(
        '1234567890123456'
      );

    expect(result)
      .toContain('3456');
  });

  // =====================================================
  // FORMAT EXPIRY
  // =====================================================

  it('should format expiry date', () => {

    const result =
      component.formatExpiry(
        '2028-12-01'
      );

    expect(result)
      .toBe('12/28');
  });

  // =====================================================
  // TOGGLE CARD NUMBER
  // =====================================================

  it('should toggle card visibility', () => {

    const card = {
      showNumber: false
    };

    component.toggleCardNumber(card);

    expect(card.showNumber)
      .toBeTrue();
  });

  // =====================================================
  // NAVIGATION
  // =====================================================

  it('should navigate to transactions', () => {

    const spy =
      spyOn(router, 'navigate');

    component.goToTransactions();

    expect(spy)
      .toHaveBeenCalledWith([
        '/user/credit-card/transaction'
      ]);
  });
});