import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { UserDetails } from './user-details';
import { ActivatedRoute, Router, provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { UserService } from '../../../../../core/services/user.service';

describe('UserDetails', () => {
  let component: UserDetails;
  let fixture: ComponentFixture<UserDetails>;

  let routerSpy: jasmine.SpyObj<Router>;
  let userServiceSpy: jasmine.SpyObj<UserService>;

  const mockRoute = {
    snapshot: {
      paramMap: {
        get: (key: string) => '1'
      }
    }
  };

  beforeEach(async () => {

    routerSpy = jasmine.createSpyObj('Router', ['navigate']);
    userServiceSpy = jasmine.createSpyObj('UserService', ['getUserById']);

    await TestBed.configureTestingModule({
      imports: [UserDetails],
      providers: [
        provideRouter([]),
        { provide: Router, useValue: routerSpy },
        { provide: UserService, useValue: userServiceSpy },
        { provide: ActivatedRoute, useValue: mockRoute }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(UserDetails);
    component = fixture.componentInstance;
  });

  // =========================
  // CREATE COMPONENT
  // =========================
  it('should create component', () => {
    expect(component).toBeTruthy();
  });

  // =========================
  // LOAD USER SUCCESS
  // =========================
  it('should load user successfully', fakeAsync(() => {

    const mockUser = {
      profileId: 1,
      name: 'John',
      image: 'john.jpg'
    };

    userServiceSpy.getUserById.and.returnValue(of(mockUser as any));

    fixture.detectChanges(); // triggers ngOnInit
    tick();

    expect(component.user).toEqual(mockUser);
    expect(component.loading).toBeFalse();
    expect(component.displayImageUrl).toBe(
      component.IMAGE_BASE_URL + 'john.jpg'
    );
  }));

  // =========================
  // INVALID USER ID
  // =========================
  it('should handle invalid user id', () => {

    const invalidRoute = {
      snapshot: {
        paramMap: {
          get: () => null
        }
      }
    };

    TestBed.resetTestingModule();

    TestBed.configureTestingModule({
      imports: [UserDetails],
      providers: [
        provideRouter([]),
        { provide: Router, useValue: routerSpy },
        { provide: UserService, useValue: userServiceSpy },
        { provide: ActivatedRoute, useValue: invalidRoute }
      ]
    }).compileComponents();

    const newFixture = TestBed.createComponent(UserDetails);
    const newComponent = newFixture.componentInstance;

    userServiceSpy.getUserById.and.returnValue(of({} as any));

    newFixture.detectChanges();

    expect(newComponent.errorMsg).toBe('Invalid user ID');
    expect(newComponent.loading).toBeFalse();
  });

  // =========================
  // API ERROR
  // =========================
  it('should handle API error', fakeAsync(() => {

    userServiceSpy.getUserById.and.returnValue(
      throwError(() => new Error('API error'))
    );

    fixture.detectChanges();
    tick();

    expect(component.errorMsg).toBe('Failed to load user details');
    expect(component.loading).toBeFalse();
  }));

  // =========================
  // NAVIGATION BACK
  // =========================
  it('should navigate back', () => {

    component.goBack();

    expect(routerSpy.navigate).toHaveBeenCalledWith([
      '/admin-dashboard/users'
    ]);
  });

  // =========================
  // EDIT USER NAVIGATION
  // =========================
  it('should navigate to edit user', () => {

    component.user = { profileId: 10 };

    component.editUser();

    expect(routerSpy.navigate).toHaveBeenCalledWith([
      '/admin-dashboard/update-user',
      10
    ]);
  });

});