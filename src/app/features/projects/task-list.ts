import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Task } from '../../core/models';

// OnPush child. It only re-renders when its @Input REFERENCE changes (or an event
// fires inside it). That is the whole point of the demo in project-detail.
@Component({
  selector: 'app-task-list',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink],
  template: `
    <table>
      <thead>
        <tr><th>Task</th><th>Status</th><th>Priority</th><th>Due</th><th></th></tr>
      </thead>
      <tbody>
        @for (t of tasks; track t.id) {
          <tr>
            <td>{{ t.title }}</td>
            <td><span class="badge">{{ t.status }}</span></td>
            <td>{{ t.priority }}</td>
            <td>{{ t.dueDate }}</td>
            <td><a [routerLink]="['/tasks', t.id, 'edit']">Edit</a></td>
          </tr>
        } @empty {
          <tr><td colspan="5" class="muted">No tasks.</td></tr>
        }
      </tbody>
    </table>
  `,
})
export class TaskList {
  @Input() tasks: Task[] = [];
}
