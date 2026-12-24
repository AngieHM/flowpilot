import { Component, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { CreateProjectModal } from './components/create-project-modal/create-project-modal';
import { Project } from './models/project.model';
import { ProjectsService } from './services/projects';
import { ProjectList } from './components/project-list/project-list';
import { Supabase } from '@app/core/services/supabase';
import { Profile } from '@app/core/services/profile';

@Component({
  selector: 'app-projects',
  standalone: true,
  imports: [FormsModule, CreateProjectModal, ProjectList],
  templateUrl: './projects.html',
  styleUrl: './projects.css',
})
export class Projects implements OnInit {

  public searchQuery = '';
  public showCreateModal = false;
  public projects = signal<Project[]>([]);

  public isLoading = signal(false);
  public errorMessage = signal('');

  public constructor(
    private readonly projectsService: ProjectsService,
    private readonly supabase: Supabase,
    private readonly profile: Profile
  ) {}

  public async ngOnInit(): Promise<void> {
    await this.loadProjects();
  }

  public async loadProjects(): Promise<void> {
    this.isLoading.set(true);
    this.errorMessage.set('');

    try {
      const loadedProjects = await this.projectsService.getProjects();
      this.projects.set(loadedProjects); // <-- missing line
    } catch (error) {
      console.error('Error loading projects:', error);
      this.errorMessage.set('Unable to load projects. Please try again.');
    } finally {
      this.isLoading.set(false);
    }
  }

  public openCreateModal(): void {
    this.showCreateModal = true;
  }

  public get filteredProjects(): Project[] {
    const query = this.searchQuery.toLowerCase().trim();

    if (!query) {
      return this.projects();
    }

    return this.projects().filter((project) =>
      project.name.toLowerCase().includes(query) ||
      project.description.toLowerCase().includes(query)
    );
  }

  public closeCreateModal(): void {
    this.showCreateModal = false;
  }

  public async createProject(projectData: {
    name: string;
    description: string;
  }): Promise<void> {
    try {
      await this.projectsService.createProject(
        projectData.name,
        projectData.description
      );

      await this.loadProjects();
      this.showCreateModal = false;

    } catch (error) {
      console.error('Error creating project:', error);
      this.errorMessage.set('Unable to create project. Please try again.');
    }
  }

  public async deleteProject(project: Project): Promise<void> {
    const confirmed = confirm(
      `Are you sure you want to delete "${project.name}"? This will permanently delete the project and all its tasks.`
    );

    if (!confirmed) return;

    try {
      await this.projectsService.deleteProject(project.id);
      await this.loadProjects();
    } catch (error) {
      console.error('Error deleting project:', error);
      this.errorMessage.set('Unable to delete project. Please try again.');
    }
  }
}