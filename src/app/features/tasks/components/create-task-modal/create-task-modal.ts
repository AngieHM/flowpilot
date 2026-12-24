import { Component, OnInit, input, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Project } from '../../../projects/models/project.model';
import { ProjectsService } from '../../../projects/services/projects';
import { Task, TaskPriority, TaskStatus } from '../../models/task.model';

export interface TaskFormData {
  project_id: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  due_date: string | null;
}

@Component({
  selector: 'app-create-task-modal',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './create-task-modal.html',
  styleUrl: './create-task-modal.css',
})
export class CreateTaskModal implements OnInit {
  public task = input<Task | null>(null);

  public modalClosed = output<void>();

  public taskSaved = output<{
    taskId?: string;
    data: TaskFormData;
  }>();

  public projects = signal<Project[]>([]);

  public title = '';
  public description = '';
  public projectId = '';
  public status: TaskStatus = 'todo';
  public priority: TaskPriority = 'medium';
  public dueDate = '';

  public isLoading = signal(false);
  public errorMessage = signal('');
  public isSaving = false;

  public constructor(
    private readonly projectsService: ProjectsService
  ) {}

  public async ngOnInit(): Promise<void> {
    this.isLoading.set(true);

    try {
      const loadedProjects = await this.projectsService.getProjects();
      this.projects.set(loadedProjects); // <-- missing line

      console.log('Projects loaded:', this.projects());

      const currentTask = this.task();

      if (currentTask) {
        this.title = currentTask.title;
        this.description = currentTask.description ?? '';
        this.projectId = currentTask.project_id;
        this.status = currentTask.status;
        this.priority = currentTask.priority;
        this.dueDate = currentTask.due_date ?? '';
      }
    } catch (error) {
      console.error('Error loading projects:', error);
      this.errorMessage.set('Unable to load projects.');
    } finally {
      this.isLoading.set(false);
    }
  }

  public saveTask(): void {
    if (!this.title.trim() || !this.projectId) {
      this.errorMessage.set('Please enter a title and select a project.');
      return;
    }

    this.errorMessage.set('');

    this.taskSaved.emit({
      taskId: this.task()?.id,
      data: {
        project_id: this.projectId,
        title: this.title.trim(),
        description: this.description.trim(),
        status: this.status,
        priority: this.priority,
        due_date: this.dueDate || null,
      },
    });
  }

  public close(): void {
    this.modalClosed.emit();
  }
}