import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Auth }  from '@app/core/services/auth';
import { Profile } from '@app/core/services/profile';
import { Workspace } from '@app/core/services/workspace';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {
  public email = '';
  public password = '';
  public errorMessage = signal('');
  public isLoading = signal(false);

  public constructor(
    private readonly auth: Auth,
    private readonly router: Router,
    private readonly workspaceService: Workspace,
    private readonly profile: Profile
  ) {}

  public async onSubmit(): Promise<void> {
    this.errorMessage.set('');
    this.isLoading.set(true);

    try {
      const { error } = await this.auth.signIn(
        this.email,
        this.password
      );

      if (error) {
        this.errorMessage.set(error.message);
        return;
      }

      const workspaces = await this.workspaceService.getUserWorkspaces();

      this.profile.setWorkspaces(workspaces);

      if (workspaces.length === 0) {
        await this.router.navigateByUrl('/workspace-onboarding');
        return;
      }

      if (workspaces.length === 1) {
        this.profile.selectWorkspace(workspaces[0].workspace_id);
        await this.profile.loadProfile();
        await this.router.navigateByUrl('/dashboard');
        return;
      } 
      await this.router.navigateByUrl('/workspace-selection');
    } catch {
      this.errorMessage.set('Something went wrong. Please try again.');
    } finally {
      this.isLoading.set(false);
    }
  }
}