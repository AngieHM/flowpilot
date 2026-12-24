import { Component, OnInit, signal } from '@angular/core';
import { Task } from './models/task.model';
import { TasksService } from './services/tasks';
import { CreateTaskModal, TaskFormData } from './components/create-task-modal/create-task-modal';

@Component({
  selector: 'app-tasks',
  standalone: true,
  imports: [CreateTaskModal],
  templateUrl: './tasks.html',
  styleUrl: './tasks.css',
})
export class Tasks implements OnInit {
  public tasks = signal<Task[]>([]);
  public isLoading = signal(true);
  public errorMessage = signal('');
  public showTaskModal = signal(false);
  public selectedTask = signal<Task | null>(null);

  public constructor(
    private readonly tasksService: TasksService
  ) {}

  public openCreateTask(): void {
    this.selectedTask.set(null);
    this.showTaskModal.set(true);
  }

  public openEditTask(task: Task): void {
    this.selectedTask.set(task);
    this.showTaskModal.set(true);
  }

  public closeTaskModal(): void {
    this.showTaskModal.set(false);
    this.selectedTask.set(null);
  }

  public async saveTask(event: { taskId?: string; data: TaskFormData }): Promise<void> {
    try {
      if (event.taskId) {
        await this.tasksService.updateTask(event.taskId, event.data);
      } else {
        await this.tasksService.createTask(event.data);
      }

      this.closeTaskModal();
      await this.loadTasks();
    } catch (error) {
      console.error('Error saving task:', error);
      this.errorMessage.set('Unable to save task. Please try again.');
    }
  }

  public async ngOnInit(): Promise<void> {
    await this.loadTasks();
  }

  public async loadTasks(): Promise<void> {
    this.isLoading.set(true);
    this.errorMessage.set('');

    try {
      this.tasks.set(await this.tasksService.getTasks());
    } catch (error) {
      console.error('Error loading tasks:', error);
      this.errorMessage.set('Unable to load tasks. Please try again.');
    } finally {
      this.isLoading.set(false);
    }
  }

  public async deleteTask(taskId: string): Promise<void> {
    const confirmed = confirm('Are you sure you want to delete this task?');

    if (!confirmed) {
      return;
    }

    try {
      await this.tasksService.deleteTask(taskId);
      await this.loadTasks();
    } catch (error) {
      console.error('Error deleting task:', error);
      this.errorMessage.set('Unable to delete task. Please try again.');
    }
  }
}