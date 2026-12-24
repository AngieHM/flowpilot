import { Injectable } from '@angular/core';
import { Auth } from './core/services/auth';
import { Profile } from './core/services/profile';
import { Workspace } from './core/services/workspace';

@Injectable({
  providedIn: 'root'
})
export class AppInitializer {
  public constructor(
    private readonly auth: Auth,
    private readonly profile: Profile,
    private readonly workspace: Workspace
  ) {}

  public async initialize(): Promise<void> {
    const user = await this.auth.getCurrentUser();

    if (!user) {
      return;
    }

    const workspaces = await this.workspace.getUserWorkspaces();

    console.log(workspaces, "....................................")


    this.profile.setWorkspaces(workspaces);

    console.log('Selected workspace:', this.profile.workspace());

    // Restore the profile if a workspace was selected previously.
    if (this.profile.workspace()) {
      await this.profile.loadProfile();
      console.log('Workspace after profile load:', this.profile.workspace());
    }
  }
}