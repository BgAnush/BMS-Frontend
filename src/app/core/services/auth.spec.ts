import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { Router } from '@angular/router';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  let service: AuthService;
  let httpMock: HttpTestingController;
  let routerSpy: jasmine.SpyObj<Router>;

  const baseUrl = 'http://localhost:8080/auth/auth';

  // This is a valid-structured JWT mock. 
  // The payload (middle part) decodes to: 
  // {"sub":"123","profileId":101,"role":"ADMIN","iat":1516239022,"exp":2524608000}
  const mockValidJwt = 'header.eyJzdWIiOiIxMjMiLCJwcm9maWxlSWQiOjEwMSwicm9sZSI6IkFETUlOIiwiaWF0IjoxNTE2MjM5MDIyLCJleHAiOjI1MjQ2MDgwMDB9.signature';

  beforeEach(() => {
    routerSpy = jasmine.createSpyObj('Router', ['navigate']);

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        AuthService,
        { provide: Router, useValue: routerSpy }
      ]
    });

    service = TestBed.inject(AuthService);
    httpMock = TestBed.inject(HttpTestingController);
    sessionStorage.clear();
  });

  afterEach(() => {
    httpMock.verify();
    sessionStorage.clear();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  // =========================
  // LOGIN LOGIC (The critical fix)
  // =========================
  it('should login, store session data, and navigate based on role', () => {
    const loginData = { customerId: 'CUS123', password: 'Password@123' };

    service.login(loginData).subscribe(res => {
      expect(res).toBe(mockValidJwt);
      
      // Check if items were stored in sessionStorage
      expect(sessionStorage.getItem('token')).toBe(mockValidJwt);
      expect(sessionStorage.getItem('role')).toBe('ADMIN');
      expect(sessionStorage.getItem('profileId')).toBe('101');
      
      // Check if navigation happened correctly for 'ADMIN' role
      expect(routerSpy.navigate).toHaveBeenCalledWith(['/admin-dashboard']);
    });

    const req = httpMock.expectOne(`${baseUrl}/login`);
    expect(req.request.method).toBe('POST');
    req.flush(mockValidJwt); // Flushes the valid mock token
  });

  // =========================
  // REGISTRATION
  // =========================
  it('should call user register API', () => {
    const formData = new FormData();
    formData.append('email', 'test@test.com');

    service.register(formData).subscribe(res => {
      expect(res).toBe('User Registered');
    });

    const req = httpMock.expectOne(`${baseUrl}/user/register`);
    expect(req.request.method).toBe('POST');
    req.flush('User Registered');
  });

  it('should call admin register API', () => {
    const formData = new FormData();
    service.AdminRegister(formData).subscribe(res => {
      expect(res).toBe('Admin Registered');
    });

    const req = httpMock.expectOne(`${baseUrl}/admin/register`);
    expect(req.request.method).toBe('POST');
    req.flush('Admin Registered');
  });

  // =========================
  // LOGOUT
  // =========================
  it('should clear session and navigate to login on logout', () => {
    sessionStorage.setItem('token', 'some-token');
    service.logout();

    expect(sessionStorage.getItem('token')).toBeNull();
    expect(routerSpy.navigate).toHaveBeenCalledWith(['/login']);
  });

  // =========================
  // AUTH UTILS
  // =========================
  it('should return true for isLoggedIn if token is valid and not expired', () => {
    sessionStorage.setItem('token', 'mock-token');
    const futureTime = Date.now() + 100000;
    sessionStorage.setItem('expiry', futureTime.toString());

    expect(service.isLoggedIn()).toBeTrue();
  });

  it('should return false for isLoggedIn if token is expired', () => {
    sessionStorage.setItem('token', 'mock-token');
    const pastTime = Date.now() - 1000;
    sessionStorage.setItem('expiry', pastTime.toString());

    expect(service.isLoggedIn()).toBeFalse();
  });

  it('should retrieve role and token from session', () => {
    sessionStorage.setItem('role', 'MANAGER');
    sessionStorage.setItem('token', 'abc-123');

    expect(service.getRole()).toBe('MANAGER');
    expect(service.getToken()).toBe('abc-123');
  });
});