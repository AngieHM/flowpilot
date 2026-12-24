import { Component, OnInit, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Project } from '../models/project.model';
import { ProjectsService } from '../services/projects';

@Component({
  selector: 'app-project-details',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './project-details.html',
  styleUrl: './project-details.css',
})
export class ProjectDetails implements OnInit {
  public project = signal<Project | null>(null);
  public isLoading = signal(true);
  public errorMessage = signal('');
  public isUpdatingStatus = signal(false);

  public constructor(
    private readonly route: ActivatedRoute,
    private readonly projectsService: ProjectsService
  ) {}

  public async ngOnInit(): Promise<void> {
    const projectId = this.route.snapshot.paramMap.get('id');

    if (!projectId) {
      this.errorMessage.set('Project not found.');
      this.isLoading.set(false);
      return;
    }

    try {
      const project = await this.projectsService.getProjectById(projectId);

      if (!project) {
        this.errorMessage.set('Project not found.');
        return;
      }

      this.project.set(project);
    } catch (error) {
      console.error('Error loading project:', error);
      this.errorMessage.set('Unable to load project.');
    } finally {
      this.isLoading.set(false);
    }
  }

  public async changeStatus(
    status: 'Planning' | 'In Progress' | 'Completed'
  ): Promise<void> {
    const currentProject = this.project();

    if (!currentProject) {
      return;
    }

    this.isUpdatingStatus.set(true);

    try {
      const databaseStatus = {
        'Planning': 'planning',
        'In Progress': 'in_progress',
        'Completed': 'completed',
      } as const;

      await this.projectsService.updateProjectStatus(
        currentProject.id,
        databaseStatus[status]
      );

      this.project.update((project) =>
        project ? { ...project, status } : null
      );
    } catch (error) {
      console.error('Error updating project status:', error);
      this.errorMessage.set('Unable to update project status.');
    } finally {
      this.isUpdatingStatus.set(false);
    }
  }
}