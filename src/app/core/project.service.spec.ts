import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ProjectService } from './project.service';
import { SEED_PROJECTS } from './mock-data';

describe('ProjectService.loadProjects', () => {
  let svc: ProjectService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), ProjectService],
    });
    svc = TestBed.inject(ProjectService);
    http = TestBed.inject(HttpTestingController);
  });

  it('populates the projects signal from the API', () => {
    svc.loadProjects();

    // BUG-14 [testing]: the assertion runs BEFORE the HTTP response is delivered.
    // loadProjects() is async, so the signal is still empty at this point and the
    // test fails. Flush the request first, then assert.
    expect(svc.projects().length).toBe(SEED_PROJECTS.length);

    http.expectOne('/api/projects').flush(SEED_PROJECTS);
  });

  afterEach(() => http.verify());
});
