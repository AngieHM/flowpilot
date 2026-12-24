import { Component, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Profile } from '@app/core/services/profile';
import { UserWorkspace } from '@app/core/models/profile.model';

@Component({
  selector: 'app-workspace-selection',
  standalone: true,
  imports: [],
  templateUrl: './workspace-selection.html',
  styleUrl: './workspace-selection.css',
})
export class WorkspaceSelection {
  public isLoading = signal(false);
  public errorMessage = signal('');

  public constructor(
    public readonly profile: Profile,
    private readonly router: Router,
  ) {}

  public async selectWorkspace(workspace: UserWorkspace): Promise<void> {
    this.isLoading.set(true);
    this.errorMessage.set('');

    try {
      this.profile.selectWorkspace(workspace.workspace_id);
      await this.profile.loadProfile();
      await this.router.navigateByUrl('/dashboard');
    } catch {
      this.errorMessage.set('Unable to load your workspace. Please try again.');
    } finally {
      this.isLoading.set(false);
    }
  }
}