import { TestBed } from '@angular/core/testing';

import {
  HttpClientTestingModule,
  HttpTestingController
} from '@angular/common/http/testing';

import { UserService } from './user.service';

describe('UserService', () => {

  let service: UserService;

  let httpMock: HttpTestingController;

  const baseUrl =
    'http://localhost:8080/users/users';

  const accountBaseUrl =
    'http://localhost:8080/accounts/accounts';

  beforeEach(() => {

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule]
    });

    service = TestBed.inject(UserService);

    httpMock = TestBed.inject(HttpTestingController);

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
  // GET ALL USERS
  // =========================

  it('should get all users', () => {

    const mockUsers = [
      { id: 1, name: 'John' },
      { id: 2, name: 'Alice' }
    ];

    service.getAllUsers()
      .subscribe(res => {

        expect(res.length).toBe(2);

        expect(res).toEqual(mockUsers);

      });

    const req = httpMock.expectOne(
      `${baseUrl}/admin/all`
    );

    expect(req.request.method).toBe('GET');

    req.flush(mockUsers);

  });

  // =========================
  // CACHE TEST
  // =========================

  it('should return cached users without second API call', () => {

    const mockUsers = [
      { id: 1, name: 'John' }
    ];

    // First API Call
    service.getAllUsers()
      .subscribe();

    const req = httpMock.expectOne(
      `${baseUrl}/admin/all`
    );

    req.flush(mockUsers);

    // Second Call Uses Cache
    service.getAllUsers()
      .subscribe(res => {

        expect(res.length).toBe(1);

        expect(res).toEqual(mockUsers);

      });

    httpMock.expectNone(
      `${baseUrl}/admin/all`
    );

  });

  // =========================
  // FORCE REFRESH
  // =========================

  it('should force refresh users', () => {

    const mockUsers = [
      { id: 1 }
    ];

    service.getAllUsers(true)
      .subscribe(res => {

        expect(res.length).toBe(1);

      });

    const req = httpMock.expectOne(
      `${baseUrl}/admin/all`
    );

    expect(req.request.method).toBe('GET');

    req.flush(mockUsers);

  });

  // =========================
  // GET USER BY ID
  // =========================

  it('should get user by id', () => {

    const id = 1;

    const mockUser = {
      id: 1,
      name: 'John'
    };

    service.getUserById(id)
      .subscribe(res => {

        expect(res).toEqual(mockUser);

      });

    const req = httpMock.expectOne(
      `${baseUrl}/admin/${id}`
    );

    expect(req.request.method).toBe('GET');

    req.flush(mockUser);

  });

  // =========================
  // UPDATE USER
  // =========================

  it('should update user', () => {

    const id = 1;

    const updateData = {
      name: 'Updated User'
    };

    service.updateUser(id, updateData)
      .subscribe(res => {

        expect(res).toEqual(updateData);

      });

    const req = httpMock.expectOne(
      `${baseUrl}/admin/${id}`
    );

    expect(req.request.method).toBe('PATCH');

    expect(req.request.body)
      .toEqual(updateData);

    req.flush(updateData);

  });

  // =========================
  // DELETE USER
  // =========================

  it('should delete user', () => {

    const id = 1;

    const mockResponse = {
      message: 'User Deleted'
    };

    service.deleteUser(id)
      .subscribe(res => {

        expect(res).toEqual(mockResponse);

      });

    const req = httpMock.expectOne(
      `${baseUrl}/admin/${id}`
    );

    expect(req.request.method).toBe('DELETE');

    req.flush(mockResponse);

  });

  // =========================
  // REFRESH USERS
  // =========================

  it('should clear users cache', () => {

    service.refreshUsers();

    expect(
      (service as any).usersCache
    ).toBeNull();

  });

  // =========================
  // GET MY ACCOUNT
  // =========================

  it('should get current user account', () => {

    const mockAccount = {
      accountNumber: '1234567890',
      balance: 5000
    };

    service.getMyAccount()
      .subscribe(res => {

        expect(res).toEqual(mockAccount);

      });

    const req = httpMock.expectOne(
      `${accountBaseUrl}/user/me`
    );

    expect(req.request.method).toBe('GET');

    req.flush(mockAccount);

  });

});