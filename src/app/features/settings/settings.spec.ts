import { TestBed } from '@angular/core/testing';
import { Settings } from './settings';

describe('Settings', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [Settings] }).compileComponents();
  });

  it('shows the settings heading', () => {
    const fixture = TestBed.createComponent(Settings);
    fixture.detectChanges();
    const heading = fixture.nativeElement.querySelector('h2')?.textContent ?? '';

    // BUG-16 [testing]: brittle/incorrect expectation. The heading actually reads
    // "Settings"; this asserts the wrong text. Fix the expectation to match the UI
    // (and prefer resilient queries over hard-coded copy where possible).
    expect(heading).toContain('Preferences');
  });
});
