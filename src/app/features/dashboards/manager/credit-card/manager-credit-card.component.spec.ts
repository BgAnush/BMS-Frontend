import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { ManagerCreditCardComponent } from './manager';
import { CreditCardService } from '../../../../core/services/credit-card.service';
import { of, throwError } from 'rxjs';
import { FormsModule } from '@angular/forms';

describe('ManagerCreditCardComponent', () => {
  let component: ManagerCreditCardComponent;
  let fixture: ComponentFixture<ManagerCreditCardComponent>;
  let cardServiceSpy: jasmine.SpyObj<CreditCardService>;

  beforeEach(async () => {
    // Create a spy for the CreditCardService
    cardServiceSpy = jasmine.createSpyObj('CreditCardService', ['approveCard', 'rejectCard']);

    await TestBed.configureTestingModule({
      imports: [ManagerCreditCardComponent, FormsModule],
      providers: [
        { provide: CreditCardService, useValue: cardServiceSpy }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ManagerCreditCardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

 
  it('should alert if cardId is missing when calling approve', () => {
    spyOn(window, 'alert');
    component.cardId = null;

    component.approve();

    expect(window.alert).toHaveBeenCalledWith('Enter Card ID');
    expect(cardServiceSpy.approveCard).not.toHaveBeenCalled();
  });

  it('should alert if cardId is missing when calling reject', () => {
    spyOn(window, 'alert');
    component.cardId = null;

    component.reject();

    expect(window.alert).toHaveBeenCalledWith('Enter Card ID');
    expect(cardServiceSpy.rejectCard).not.toHaveBeenCalled();
  });

  it('should call approveCard and show success alert on success', fakeAsync(() => {
    // Arrange
    const mockId = 123;
    const mockResponse = { status: 'APPROVED' };
    spyOn(window, 'alert');
    component.cardId = mockId;
    cardServiceSpy.approveCard.and.returnValue(of(mockResponse));

    // Act
    component.approve();
    tick();

    // Assert
    expect(cardServiceSpy.approveCard).toHaveBeenCalledWith(mockId);
    expect(component.result).toEqual(mockResponse);
    expect(window.alert).toHaveBeenCalledWith('Card Approved ✅');
  }));

  it('should show error alert if approveCard fails', fakeAsync(() => {
    // Arrange
    spyOn(window, 'alert');
    component.cardId = 123;
    cardServiceSpy.approveCard.and.returnValue(throwError(() => new Error('API Error')));

    // Act
    component.approve();
    tick();

    // Assert
    expect(window.alert).toHaveBeenCalledWith('Approval failed ❌');
  }));


  it('should call rejectCard and show success alert on success', fakeAsync(() => {
    // Arrange
    const mockId = 456;
    const mockResponse = { status: 'REJECTED' };
    spyOn(window, 'alert');
    component.cardId = mockId;
    cardServiceSpy.rejectCard.and.returnValue(of(mockResponse));

    // Act
    component.reject();
    tick();

    // Assert
    expect(cardServiceSpy.rejectCard).toHaveBeenCalledWith(mockId);
    expect(component.result).toEqual(mockResponse);
    expect(window.alert).toHaveBeenCalledWith('Card Rejected ❌');
  }));

  it('should show error alert if rejectCard fails', fakeAsync(() => {
    // Arrange
    spyOn(window, 'alert');
    component.cardId = 456;
    cardServiceSpy.rejectCard.and.returnValue(throwError(() => new Error('API Error')));

    // Act
    component.reject();
    tick();

    // Assert
    expect(window.alert).toHaveBeenCalledWith('Rejection failed ❌');
  }));
});