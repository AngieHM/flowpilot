import { AfterContentChecked, AfterViewInit, Component, computed, input, OnInit, output } from '@angular/core';
import { Project } from '../../models/project.model';
import { ProjectCard } from '../project-card/project-card';

@Component({
  selector: 'app-project-list',
  standalone: true,
  imports: [ProjectCard],
  templateUrl: './project-list.html',
  styleUrl: './project-list.css',
})
export class ProjectList {
  public projects = input<Project[]>([]);
  public searchQuery = input<string>('');
  public deleteRequested = output<Project>();

  public filteredProjects = computed(() => {
    const query = this.searchQuery().toLowerCase().trim();

    if (!query) {
      return this.projects();
    }

    return this.projects().filter((project) =>
      project.name.toLowerCase().includes(query) ||
      project.description.toLowerCase().includes(query)
    );
  });
}