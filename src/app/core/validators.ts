import { AbstractControl, AsyncValidatorFn, ValidationErrors, ValidatorFn } from '@angular/forms';
import { Observable, map } from 'rxjs';
import { ProjectService } from './project.service';

// Cross-field validator: dueDate must be on/after startDate. Designed to run on the
// FORM GROUP (so it can read both controls). If you attach it to a single control,
// control.get('dueDate') is null and it silently never validates.
export const dateRangeValidator: ValidatorFn = (group: AbstractControl): ValidationErrors | null => {
  const start = group.get('startDate')?.value;
  const due = group.get('dueDate')?.value;
  if (!start || !due) return null;
  return new Date(due) < new Date(start) ? { dateRange: true } : null;
};

// Async uniqueness check. MUST be supplied as an ASYNC validator (3rd FormControl
// arg). If put in the sync slot, Angular treats the returned Observable as a
// truthy error object and the field is always invalid.
export function uniqueProjectNameValidator(svc: ProjectService): AsyncValidatorFn {
  return (control: AbstractControl): Observable<ValidationErrors | null> =>
    svc.existingProjectNames().pipe(
      map((names) => (names.includes(String(control.value).toLowerCase()) ? { taken: true } : null)),
    );
}
