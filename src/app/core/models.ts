export type TaskStatus = 'todo' | 'in-progress' | 'done';
export type TaskPriority = 'low' | 'medium' | 'high';

export interface Task {
  id: number;
  projectId: number;
  title: string;
  status: TaskStatus;
  priority: TaskPriority;
  startDate: string; // ISO date
  dueDate: string; // ISO date
  estimateHours: number;
}

export interface Project {
  id: number;
  name: string;
  description: string;
  color: string;
  archived: boolean;
}
