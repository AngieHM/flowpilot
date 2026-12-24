import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Profile } from '@app/core/services/profile';
import { Workspace } from '@app/core/services/workspace';

@Component({
  selector: 'app-workspace-onboarding',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './workspace-onboarding.html',
  styleUrl: './workspace-onboarding.css',
})
export class WorkspaceOnboarding {
  public workspaceName = '';
  public isLoading = signal(false);
  public errorMessage = signal('');

  public constructor(
    private readonly workspaceService: Workspace,
    private readonly router: Router,
    private readonly profile: Profile,
  ) {}

  public async createWorkspace(): Promise<void> {
    const name = this.workspaceName.trim();

    if (!name) {
      this.errorMessage.set('Please enter a workspace name.');
      return;
    }

    this.isLoading.set(true);
    this.errorMessage.set('');

    try {
      const workspaceId = await this.workspaceService.createWorkspace(name);

      const workspaces = await this.workspaceService.getUserWorkspaces();

      this.profile.setWorkspaces(workspaces);
      this.profile.selectWorkspace(workspaceId);

      await this.profile.loadProfile();

      await this.router.navigateByUrl('/dashboard');
    } catch {
      this.errorMessage.set(
        'Unable to create your workspace. Please try again.'
      );
    } finally {
      this.isLoading.set(false);
    }
  }
}