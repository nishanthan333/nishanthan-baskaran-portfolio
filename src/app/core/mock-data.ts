import { Project, Task } from './models';

export const SEED_PROJECTS: Project[] = [
  { id: 1, name: 'Website Redesign', description: 'Marketing site refresh', color: '#4f46e5', archived: false },
  { id: 2, name: 'Mobile App', description: 'iOS + Android MVP', color: '#0891b2', archived: false },
  { id: 3, name: 'Data Platform', description: 'Internal analytics', color: '#16a34a', archived: false },
  { id: 4, name: 'Legacy Migration', description: 'Move off the monolith', color: '#ea580c', archived: true },
];

export const SEED_TASKS: Task[] = [
  { id: 101, projectId: 1, title: 'Design hero section', status: 'done', priority: 'high', startDate: '2026-06-01', dueDate: '2026-06-05', estimateHours: 8 },
  { id: 102, projectId: 1, title: 'Build navbar', status: 'in-progress', priority: 'medium', startDate: '2026-06-03', dueDate: '2026-06-10', estimateHours: 5 },
  { id: 103, projectId: 1, title: 'Wire up contact form', status: 'todo', priority: 'low', startDate: '2026-06-08', dueDate: '2026-06-15', estimateHours: 4 },
  { id: 201, projectId: 2, title: 'Auth flow', status: 'in-progress', priority: 'high', startDate: '2026-06-02', dueDate: '2026-06-12', estimateHours: 13 },
  { id: 202, projectId: 2, title: 'Push notifications', status: 'todo', priority: 'medium', startDate: '2026-06-10', dueDate: '2026-06-20', estimateHours: 8 },
  { id: 301, projectId: 3, title: 'ETL pipeline', status: 'todo', priority: 'high', startDate: '2026-06-05', dueDate: '2026-06-25', estimateHours: 21 },
];
