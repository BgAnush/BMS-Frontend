import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { Register } from './register';
import { AuthService } from '../../../core/services/auth.service';
import { Router, provideRouter } from '@angular/router'; // Added provideRouter
import { ToastService } from '../../../shared/toast/toast.service';
import { of, throwError } from 'rxjs';

describe('Register Component', () => {
  let component: Register;
  let fixture: ComponentFixture<Register>;
  let authServiceSpy: jasmine.SpyObj<AuthService>;
  let toastSpy: jasmine.SpyObj<ToastService>;
  let router: Router;

  // Helper to fill a valid form
  const fillValidForm = () => {
    component.email = 'test@gmail.com';
    component.password = 'Password@123';
    component.fullName = 'John Doe';
    component.mobileNumber = '9876543210';
    component.address = 'Bangalore';
    component.gender = 'Male';
    component.dateOfBirth = '2000-01-01';
    component.selectedFile = new File(['img'], 'test.png');
  };

  beforeEach(async () => {
    authServiceSpy = jasmine.createSpyObj('AuthService', ['register']);
    toastSpy = jasmine.createSpyObj('ToastService', ['show']);

    await TestBed.configureTestingModule({
      imports: [Register],
      providers: [
        // CRITICAL: This fixes the "No provider found for ActivatedRoute" error
        provideRouter([]), 
        { provide: AuthService, useValue: authServiceSpy },
        { provide: ToastService, useValue: toastSpy }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(Register);
    component = fixture.componentInstance;
    router = TestBed.inject(Router); // Inject the actual router from TestBed
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should not register when form is invalid', () => {
    component.email = '';
    component.register();
    expect(authServiceSpy.register).not.toHaveBeenCalled();
  });

  it('should calculate password strength', () => {
    component.password = 'Abc@1234';
    expect(component.checkStrength()).toBe('Strong');
    
    component.password = '123';
    expect(component.checkStrength()).toBe('Weak');
  });

  it('should set file on file select', () => {
    const file = new File(['data'], 'photo.png');
    const event = { target: { files: [file] } };

    component.onFileSelect(event);

    expect(component.selectedFile).toBe(file);
    expect(component.imageName).toBe('photo.png');
  });

  it('should register successfully and navigate to login', fakeAsync(() => {
    fillValidForm();
    authServiceSpy.register.and.returnValue(of('Account Created CUS123456 SUCCESS'));
    const navigateSpy = spyOn(router, 'navigate');

    component.register();
    tick(); // Process the observable subscription

    expect(authServiceSpy.register).toHaveBeenCalled();
    expect(component.customerId).toBe('CUS123456');
    expect(toastSpy.show).toHaveBeenCalledWith('Account Created! ID: CUS123456', 'success');

    tick(1500); // Advance time for the setTimeout
    expect(navigateSpy).toHaveBeenCalledWith(['/login']);
  }));

  it('should show warning if customer ID not found in response', fakeAsync(() => {
    fillValidForm();
    authServiceSpy.register.and.returnValue(of('Account Created Successfully but no ID'));

    component.register();
    tick();

    expect(toastSpy.show).toHaveBeenCalledWith('Account created but ID not found', 'warning');
  }));

  it('should handle registration error', fakeAsync(() => {
    fillValidForm();
    authServiceSpy.register.and.returnValue(throwError(() => new Error('API error')));

    component.register();
    tick();

    expect(component.loading).toBeFalse();
    expect(toastSpy.show).toHaveBeenCalledWith('Registration failed!', 'error');
  }));
});