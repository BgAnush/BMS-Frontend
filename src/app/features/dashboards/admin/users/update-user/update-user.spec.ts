import { ComponentFixture, TestBed } from '@angular/core/testing';
import { UpdateUser } from './update-user';
import { ActivatedRoute, Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { UserService } from '../../../../../core/services/user.service';

describe('UpdateUser Component', () => {

  let component: UpdateUser;
  let fixture: ComponentFixture<UpdateUser>;

  let userServiceSpy: jasmine.SpyObj<UserService>;
  let routerSpy: jasmine.SpyObj<Router>;

  const activatedRouteMock = {
    snapshot: {
      paramMap: {
        get: () => '1'
      }
    }
  };

  beforeEach(async () => {

    userServiceSpy = jasmine.createSpyObj('UserService', [
      'getUserById',
      'updateUser'
    ]);

    routerSpy = jasmine.createSpyObj('Router', ['navigate']);

    await TestBed.configureTestingModule({
      imports: [UpdateUser],
      providers: [
        { provide: ActivatedRoute, useValue: activatedRouteMock },
        { provide: UserService, useValue: userServiceSpy },
        { provide: Router, useValue: routerSpy }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(UpdateUser);
    component = fixture.componentInstance;
  });

  // =========================
  // CREATE COMPONENT
  // =========================
  it('should create', () => {
    expect(component).toBeTruthy();
  });

  // =========================
  // LOAD USER SUCCESS
  // =========================
  it('should load user successfully', () => {

    const mockUser = {
      profileId: 1,
      fullName: 'John',
      mobileNumber: '1234567890',
      address: 'Test',
      about: 'About'
    };

    userServiceSpy.getUserById.and.returnValue(of(mockUser));

    component.loadUser();

    expect(component.user).toEqual(mockUser);
    expect(component.loading).toBeFalse();
  });

  // =========================
  // LOAD USER ERROR
  // =========================
  it('should handle load user error', () => {

    userServiceSpy.getUserById.and.returnValue(
      throwError(() => new Error('Error'))
    );

    component.loadUser();

    expect(component.errorMsg).toBe('Failed to load user');
    expect(component.loading).toBeFalse();
  });

  // =========================
  // UPDATE USER SUCCESS
  // =========================
  it('should update user and navigate', (done) => {

    component.user = {
      profileId: 1,
      fullName: 'John',
      mobileNumber: '123',
      address: 'addr',
      about: 'about'
    };

    userServiceSpy.updateUser.and.returnValue(of({}));

    component.updateUser();

    expect(userServiceSpy.updateUser).toHaveBeenCalled();

    setTimeout(() => {
      expect(routerSpy.navigate)
        .toHaveBeenCalledWith(['/admin-dashboard/users']);
      done();
    }, 1100);
  });

  // =========================
  // CANCEL NAVIGATION
  // =========================
  it('should navigate on cancel', () => {

    component.cancel();

    expect(routerSpy.navigate)
      .toHaveBeenCalledWith(['/admin-dashboard/users']);
  });

});