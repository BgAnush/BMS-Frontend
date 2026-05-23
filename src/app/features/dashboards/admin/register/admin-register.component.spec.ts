import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { AdminRegister } from './register';
import { AuthService } from '../../../../core/services/auth.service';
import { ToastService } from '../../../../shared/toast/toast.service';
import { Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { FormsModule } from '@angular/forms';

describe('AdminRegister', () => {
  let component: AdminRegister;
  let fixture: ComponentFixture<AdminRegister>;
  let authServiceSpy: jasmine.SpyObj<AuthService>;
  let toastServiceSpy: jasmine.SpyObj<ToastService>;
  let routerSpy: jasmine.SpyObj<Router>;

  beforeEach(async () => {
    authServiceSpy = jasmine.createSpyObj('AuthService', ['AdminRegister']);
    toastServiceSpy = jasmine.createSpyObj('ToastService', ['show']);
    routerSpy = jasmine.createSpyObj('Router', ['navigate']);

    await TestBed.configureTestingModule({
      imports: [AdminRegister, FormsModule],
      providers: [
        { provide: AuthService, useValue: authServiceSpy },
        { provide: ToastService, useValue: toastServiceSpy },
        { provide: Router, useValue: routerSpy }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(AdminRegister);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });


  it('should invalidate empty form', () => {
    const isValid = component.validateForm();
    expect(isValid).toBeFalse();
    expect(component.emailError).toBe('Invalid email');
    expect(component.fullNameError).toBe('Full name required');
  });

  it('should validate email format correctly', () => {
    component.email = 'invalid-email';
    component.validateForm();
    expect(component.emailError).toBe('Invalid email');

    component.email = 'test@example.com';
    component.validateForm();
    expect(component.emailError).toBe('');
  });

  it('should validate mobile number (Indian format)', () => {
    component.mobileNumber = '12345'; // Too short
    component.validateForm();
    expect(component.mobileError).toBe('Invalid mobile number');

    component.mobileNumber = '9876543210'; // Valid
    component.validateForm();
    expect(component.mobileError).toBe('');
  });


  it('should identify a weak password', () => {
    component.password = '123';
    component.checkStrength();
    expect(component.strengthText).toBe('Weak');
    expect(component.strengthClass).toBe('weak');
  });

  it('should identify a strong password', () => {
    component.password = 'Complex@123'; // Length, Upper, Lower, Number, Special
    component.checkStrength();
    expect(component.strengthText).toBe('Strong');
    expect(component.strengthClass).toBe('strong');
  });


  it('should reject files larger than 5MB', () => {
    const largeFile = new File([''], 'large.png', { type: 'image/png' });
    Object.defineProperty(largeFile, 'size', { value: 6 * 1024 * 1024 }); // 6MB

    const event = { target: { files: [largeFile] } };
    component.onFileSelect(event);

    expect(component.imageError).toBe('Image must be under 5MB');
    expect(component.selectedFile).toBeNull();
  });

  it('should accept valid files', () => {
    const validFile = new File([''], 'avatar.png', { type: 'image/png' });
    const event = { target: { files: [validFile] } };
    
    component.onFileSelect(event);
    
    expect(component.selectedFile).toBe(validFile);
    expect(component.imageError).toBe('');
  });


  it('should show toast warning if form is invalid on register()', () => {
    component.register();
    expect(toastServiceSpy.show).toHaveBeenCalledWith('Fix form errors before submitting', 'warning');
    expect(authServiceSpy.AdminRegister).not.toHaveBeenCalled();
  });

  it('should handle successful registration and extract Customer ID', fakeAsync(() => {
    // Fill required valid data
    component.email = 'admin@bank.com';
    component.password = 'Admin@123';
    component.fullName = 'John Doe';
    component.mobileNumber = '9876543210';
    component.gender = 'Male';
    component.address = '123 Street';
    component.dateOfBirth = '1990-01-01';
    component.selectedFile = new File([''], 'img.png');

    const mockResponse = "Account created. ID is ADM12345ABC";
    authServiceSpy.AdminRegister.and.returnValue(of(mockResponse));

    component.register();
    
    expect(component.customerId).toBe('ADM12345ABC');
    expect(localStorage.getItem('customerId')).toBe('ADM12345ABC');
    expect(toastServiceSpy.show).toHaveBeenCalledWith(jasmine.stringMatching(/successfully/), 'success', 3000);

    tick(3000); // Wait for redirect timeout
    expect(routerSpy.navigate).toHaveBeenCalledWith(['/admin-dashboard/users']);
  }));

  it('should handle registration failure', () => {
    // Force form to be valid for this test
    spyOn(component, 'validateForm').and.returnValue(true);
    authServiceSpy.AdminRegister.and.returnValue(throwError(() => new Error('Conflict')));

    component.register();

    expect(component.loading).toBeFalse();
    expect(toastServiceSpy.show).toHaveBeenCalledWith(
      jasmine.stringMatching(/Registration failed/),
      'error',
      5000
    );
  });

  it('should reset the form to initial state', () => {
    component.email = 'some@email.com';
    component.role = 'MANAGER';
    component.resetForm();

    expect(component.email).toBe('');
    expect(component.role).toBe('ADMIN');
    expect(component.customerId).toBeNull();
  });
});