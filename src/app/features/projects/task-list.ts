import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Task } from '../../core/models';

// OnPush child. It only re-renders when its @Input REFERENCE changes (or an event
// fires inside it). That is the whole point of the demo in project-detail.
@Component({
  selector: 'app-task-list',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink],
  templateUrl: './task-list.html',
  styleUrl: './task-list.scss',
})
export class TaskList {
  @Input() tasks: Task[] = [];
}
