import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LoginComponent } from './login';
import { FormsModule } from '@angular/forms';
import { provideRouter } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { of, throwError } from 'rxjs';

describe('LoginComponent', () => {
  let component: LoginComponent;
  let fixture: ComponentFixture<LoginComponent>;
  let authServiceSpy: jasmine.SpyObj<AuthService>;

  beforeEach(async () => {
    // 1. Create the spy with strict method names
    const spy = jasmine.createSpyObj('AuthService', ['login']);

    await TestBed.configureTestingModule({
      imports: [
        LoginComponent, // Standalone component
        FormsModule
      ],
      providers: [
        // 2. Use modern router provider instead of RouterTestingModule
        provideRouter([]),
        { provide: AuthService, useValue: spy }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(LoginComponent);
    component = fixture.componentInstance;
    authServiceSpy = TestBed.inject(AuthService) as jasmine.SpyObj<AuthService>;

    fixture.detectChanges();
  });

  it('should create login component', () => {
    expect(component).toBeTruthy();
  });

  // =========================
  // VALIDATION TESTS
  // =========================
  it('should show errors when fields are empty', () => {
    component.customerId = '';
    component.password = '';

    const result = component.validate();

    expect(result).toBeFalse();
    expect(component.customerIdError).toBe('Customer ID is required');
    expect(component.passwordError).toBe('Password is required');
  });

 it('should validate invalid customer ID format', () => {
  component.customerId = 'XYZ123456';
  component.password = 'Password@123';

  const result = component.validate();

  expect(result).toBeFalse();
  expect(component.customerIdError)
    .toBe('Customer ID must start with CUS / ADM / MNG');
});

  it('should pass validation for correct input', () => {
    component.customerId = 'CUS123456';
    component.password = 'Password@123';

    const result = component.validate();

    expect(result).toBeTrue();
    expect(component.customerIdError).toBe('');
    expect(component.passwordError).toBe('');
  });

  // =========================
  // LOGIN LOGIC TESTS
  // =========================
  it('should call authService login on valid form submission', () => {
    component.customerId = 'CUS123456';
    component.password = 'Password@123';

    // 3. Using <any> in of() ensures the mock data doesn't trigger a TypeScript error
    authServiceSpy.login.and.returnValue(of<any>({ token: 'dummy-token' }));

    component.login();

    expect(authServiceSpy.login).toHaveBeenCalledWith({
      customerId: 'CUS123456',
      password: 'Password@123'
    });
  });

  it('should handle login error and reset loading state', () => {
    component.customerId = 'CUS123456';
    component.password = 'Password@123';

    // Simulate API Error
    authServiceSpy.login.and.returnValue(
      throwError(() => new Error('Invalid credentials'))
    );

    component.login();

    expect(component.loading).toBeFalse();
    expect(component.passwordError).toBe('Invalid customer ID or password');
  });

  // =========================
  // UI LOGIC TESTS
  // =========================
  it('should toggle password visibility boolean', () => {
    const initialState = component.showPassword;

    component.togglePassword();
    expect(component.showPassword).toBe(!initialState);

    component.togglePassword();
    expect(component.showPassword).toBe(initialState);
  });
});