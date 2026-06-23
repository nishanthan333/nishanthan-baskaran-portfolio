import { Component, OnInit, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { CanComponentDeactivate } from '../../core/unsaved-changes.guard';
import { ProjectService } from '../../core/project.service';
import { dateRangeValidator, uniqueProjectNameValidator } from '../../core/validators';
import { TaskPriority, TaskStatus } from '../../core/models';

@Component({
  selector: 'app-task-form',
  imports: [ReactiveFormsModule],
  template: `
    <h2>{{ editing() ? 'Edit task' : 'New task' }}</h2>

    <form class="card" style="max-width:520px" [formGroup]="form" (ngSubmit)="save()">
      <div class="field">
        <label>Title</label>
        <input formControlName="title" />
        @if (form.controls.title.pending) { <small class="muted">checking…</small> }
        @if (form.controls.title.hasError('taken')) { <small class="error">Name already in use</small> }
      </div>

      <div class="row">
        <div class="field" style="flex:1">
          <label>Status</label>
          <select formControlName="status">
            <option value="todo">To do</option>
            <option value="in-progress">In progress</option>
            <option value="done">Done</option>
          </select>
        </div>
        <div class="field" style="flex:1">
          <label>Priority</label>
          <select formControlName="priority">
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
        </div>
      </div>

      <div class="row">
        <div class="field" style="flex:1">
          <label>Start date</label>
          <input type="date" formControlName="startDate" />
        </div>
        <div class="field" style="flex:1">
          <label>Due date</label>
          <input type="date" formControlName="dueDate" />
        </div>
      </div>
      @if (form.hasError('dateRange')) {
        <p class="error">Due date must be on or after the start date.</p>
      }

      <div class="field">
        <label>Estimate (hours)</label>
        <input type="number" formControlName="estimateHours" />
      </div>

      <button class="primary" type="submit" [disabled]="form.invalid">Save</button>
    </form>
  `,
})
export class TaskForm implements OnInit, CanComponentDeactivate {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private svc = inject(ProjectService);

  readonly editing = signal(false);
  private taskId: number | null = null;
  private projectId: number | null = null;

  readonly form = new FormGroup(
    {
      // BUG-12 [forms]: the async uniqueness validator is passed in the SYNC
      // validators array. Angular calls it synchronously, gets an Observable back,
      // treats that truthy object as a validation error, and the field is invalid
      // forever — the Save button never enables.
      title: new FormControl('', {
        nonNullable: true,
        validators: [Validators.required, uniqueProjectNameValidator(this.svc) as never],
      }),
      status: new FormControl<TaskStatus>('todo', { nonNullable: true }),
      priority: new FormControl<TaskPriority>('medium', { nonNullable: true }),
      startDate: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
      dueDate: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
      estimateHours: new FormControl(1, { nonNullable: true, validators: [Validators.min(1)] }),
    },
    // BUG-11 [forms]: dateRangeValidator needs BOTH controls, so it must live on the
    // group. (Attaching it to a single control instead means group.get('dueDate')
    // is null and the rule silently never runs — try moving it onto `startDate`.)
    { validators: [dateRangeValidator] },
  );

  ngOnInit(): void {
    const segments = this.route.snapshot.url.map((s) => s.path);
    if (segments.includes('edit')) {
      this.editing.set(true);
      this.taskId = Number(this.route.snapshot.paramMap.get('id'));
      this.svc.getTask(this.taskId).subscribe((t) => {
        this.projectId = t.projectId;
        this.form.patchValue(t);
      });
    } else {
      this.projectId = Number(this.route.snapshot.paramMap.get('id'));
    }
  }

  confirmLeave(): boolean {
    if (this.form.pristine) return true;
    return window.confirm('You have unsaved changes. Leave anyway?');
  }

  save(): void {
    if (this.form.invalid) return;
    const value = this.form.getRawValue();
    const request = this.editing()
      ? this.svc.updateTask(this.taskId!, value)
      : this.svc.createTask({ ...value, projectId: this.projectId! });
    request.subscribe(() => {
      this.form.markAsPristine();
      this.router.navigate(['/projects', this.projectId]);
    });
  }
}
