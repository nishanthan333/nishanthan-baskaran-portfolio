import { TestBed } from '@angular/core/testing';
import { Dashboard } from './dashboard';

// BUG-15 [testing]: Dashboard injects the APP_CONFIG token, which is provided in
// app.config.ts but NOT here. Creating the component throws NullInjectorError:
// "No provider for InjectionToken APP_CONFIG". Provide it in the TestBed.
describe('Dashboard', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Dashboard],
      providers: [],
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(Dashboard);
    expect(fixture.componentInstance).toBeTruthy();
  });
});
