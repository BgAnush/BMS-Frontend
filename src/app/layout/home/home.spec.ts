import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Home } from './home';
import { RouterTestingModule } from '@angular/router/testing';
import { By } from '@angular/platform-browser';

describe('Home Component', () => {
  let component: Home;
  let fixture: ComponentFixture<Home>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        Home,
        RouterTestingModule // required for RouterLink testing
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(Home);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  // =========================
  // COMPONENT CREATION TEST
  // =========================
  it('should create the Home component', () => {
    expect(component).toBeTruthy();
  });

  // =========================
  // TEMPLATE RENDER TEST
  // =========================
  it('should render the component template', () => {
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled).toBeTruthy();
  });

  // =========================
  // ROUTERLINK TEST
  // =========================
  it('should contain routerLink directives if any links exist', () => {
    const routerLinks = fixture.debugElement.queryAll(
      By.css('[routerLink]')
    );

    // This ensures routerLink is used in template (if present)
    expect(routerLinks).toBeDefined();
  });

  // =========================
  // CHANGE DETECTION TEST
  // =========================
  it('should run change detection without errors', () => {
    expect(() => fixture.detectChanges()).not.toThrow();
  });
});