import { ComponentFixture, TestBed } from '@angular/core/testing';
import { UserProfileComponent } from './user-profile';
import { UserProfileService } from './user-profile.service';
import { provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';

describe('UserProfileComponent', () => {
  let component: UserProfileComponent;
  let fixture: ComponentFixture<UserProfileComponent>;
  
  // 1. Properly typed Spy object
  let serviceSpy: jasmine.SpyObj<UserProfileService>;

  beforeEach(async () => {
    // 2. Initialize the spy with the method names used in the component
    serviceSpy = jasmine.createSpyObj('UserProfileService', ['getMyProfile']);

    await TestBed.configureTestingModule({
      // 3. Standalone components MUST be in imports
      imports: [UserProfileComponent],
      providers: [
        // 4. Critical fix for RouterLink/ActivatedRoute errors
        provideRouter([]),
        // 5. Inject the mock service
        { provide: UserProfileService, useValue: serviceSpy }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(UserProfileComponent);
    component = fixture.componentInstance;
  });

  // =========================
  // SUCCESS CASE
  // =========================
  it('should load profile successfully', () => {
    const mockProfile = {
      data: {
        fullName: 'John Doe',
        image: 'profile image.jpg',
        accountNumber: '123456789'
      }
    };

    // Correct syntax: Reference the property .getMyProfile (no parentheses)
    serviceSpy.getMyProfile.and.returnValue(of<any>(mockProfile));
    // Trigger ngOnInit and the subscription
    fixture.detectChanges();

    expect(component.loading).toBeFalse();
    expect(component.profile.fullName).toBe('John Doe');
    
    // Verify your image cleaning logic (space replaced by _)
    expect(component.displayImageUrl).toContain('profile_image.jpg');
  });

  // =========================
  // ERROR CASE
  // =========================
  it('should handle load profile error', () => {
    // Simulate an API failure
    serviceSpy.getMyProfile.and.returnValue(throwError(() => new Error('API Fail')));

    fixture.detectChanges();

    expect(component.loading).toBeFalse();
    expect(component.errorMsg).toBe('Failed to load profile');
  });

  // =========================
  // UI LOGIC CASE
  // =========================
  it('should toggle account number visibility', () => {
    // Provide a default return so ngOnInit doesn't crash
   serviceSpy.getMyProfile.and.returnValue(of<any>({ data: {} }));
    fixture.detectChanges();

    expect(component.showAccountNumber).toBeFalse();
    component.toggleAccountNumber();
    expect(component.showAccountNumber).toBeTrue();
  });

  it('should mask account number correctly', () => {
    component.profile = { accountNumber: '99999' };
    expect(component.maskedAccountNumber).toBe('*****');
  });
});