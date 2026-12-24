export interface Project {
  id: string;
  name: string;
  description: string;
  status: 'In Progress' | 'Planning' | 'Completed';
  progress: number;
  tasksCompleted: number;
  totalTasks: number;
  color: string;
}