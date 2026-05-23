import {
  ComponentFixture,
  TestBed
} from '@angular/core/testing';

import { Subject } from 'rxjs';

import { ToastComponent } from './toast';

import {
  ToastService,
  Toast
} from './toast.service';

describe('ToastComponent', () => {

  let component: ToastComponent;

  let fixture: ComponentFixture<ToastComponent>;

  let toastSubject: Subject<Toast | null>;

  let toastServiceSpy: jasmine.SpyObj<ToastService>;

  beforeEach(async () => {

    // Create Subject
    toastSubject = new Subject<Toast | null>();

    // Create Spy Object
    toastServiceSpy = jasmine.createSpyObj(
      'ToastService',
      [],
      {
        toastState$: toastSubject.asObservable()
      }
    );

    await TestBed.configureTestingModule({

      // Standalone component goes in imports
      imports: [ToastComponent],

      providers: [
        {
          provide: ToastService,
          useValue: toastServiceSpy
        }
      ]

    }).compileComponents();

    fixture = TestBed.createComponent(ToastComponent);

    component = fixture.componentInstance;

    fixture.detectChanges();

  });

  // =========================
  // COMPONENT CREATION
  // =========================

  it('should create component', () => {

    expect(component).toBeTruthy();

  });

  // =========================
  // RECEIVE TOAST DATA
  // =========================

  it('should receive toast data', () => {

    const mockToast: Toast = {
      message: 'Success',
      type: 'success'
    };

    toastSubject.next(mockToast);

    fixture.detectChanges();

    expect(component.toast).toEqual(mockToast);

  });

  // =========================
  // HANDLE NULL TOAST
  // =========================

  it('should handle null toast', () => {

    toastSubject.next(null);

    fixture.detectChanges();

    expect(component.toast).toBeNull();

  });

  // =========================
  // UNSUBSCRIBE ON DESTROY
  // =========================

  it('should unsubscribe on destroy', () => {

    const unsubscribeSpy = spyOn(
      component['subscription'],
      'unsubscribe'
    );

    component.ngOnDestroy();

    expect(unsubscribeSpy).toHaveBeenCalled();

  });

});