import { CanDeactivateFn } from '@angular/router';

export interface CanComponentDeactivate {
  confirmLeave(): boolean;
}

// BUG-03 [routing/guard]: the guard unconditionally returns true. The component's
// unsaved-changes check (confirmLeave) is never invoked, so navigating away from a
// dirty form silently discards edits with no confirmation prompt.
export const unsavedChangesGuard: CanDeactivateFn<CanComponentDeactivate> = () => {
  return true;
};
