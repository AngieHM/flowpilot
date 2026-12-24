import { Component, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Profile } from '@app/core/services/profile';
import { Supabase } from '@app/core/services/supabase';
import { Auth } from '@app/core/services/auth';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './settings.html',
  styleUrl: './settings.css',
})
export class Settings implements OnInit {
  public fullName = '';
  public workspaceName = '';

  public isSavingProfile = signal(false);
  public isSavingWorkspace = signal(false);
  public successMessage = signal('');
  public errorMessage = signal('');

  public constructor(
    private readonly profile: Profile,
    private readonly supabase: Supabase,
    private readonly auth: Auth,
    private readonly router: Router
  ) {}

  public ngOnInit(): void {
    this.fullName = this.profile.profile()?.full_name ?? '';
    this.workspaceName =
      this.profile.workspace()?.workspaces?.name ?? '';
  }

  public async saveProfile(): Promise<void> {
    const user = this.profile.profile();
    if (!user || !this.fullName.trim()) return;

    this.isSavingProfile.set(true);
    this.errorMessage.set('');
    this.successMessage.set('');

    try {
      const { error } = await this.supabase.client
        .from('profiles')
        .update({ full_name: this.fullName.trim() })
        .eq('id', user.id);

      if (error) throw error;

      this.profile.profile.update((current: any) =>
        current ? { ...current, full_name: this.fullName.trim() } : null
      );

      this.successMessage.set('Profile updated successfully.');
    } catch (error) {
      console.error(error);
      this.errorMessage.set('Unable to update your profile.');
    } finally {
      this.isSavingProfile.set(false);
    }
  }

  public async saveWorkspace(): Promise<void> {
    const workspaceId = this.profile.workspace()?.workspace_id;
    if (!workspaceId || !this.workspaceName.trim()) return;

    this.isSavingWorkspace.set(true);
    this.errorMessage.set('');
    this.successMessage.set('');

    try {
      const { error } = await this.supabase.client
        .from('workspaces')
        .update({ name: this.workspaceName.trim() })
        .eq('id', workspaceId);

      if (error) throw error;

      this.profile.workspace.update((current: any) =>
        current?.workspaces
          ? {
              ...current,
              workspaces: {
                ...current.workspaces,
                name: this.workspaceName.trim(),
              },
            }
          : current
      );

      this.profile.workspaces.update((memberships: any) =>
        memberships.map((member: any) =>
          member.workspace_id === workspaceId && member.workspaces
            ? {
                ...member,
                workspaces: {
                  ...member.workspaces,
                  name: this.workspaceName.trim(),
                },
              }
            : member
        )
      );

      this.successMessage.set('Workspace updated successfully.');
    } catch (error) {
      console.error(error);
      this.errorMessage.set('Unable to update workspace. Check your permissions.');
    } finally {
      this.isSavingWorkspace.set(false);
    }
  }

  public async signOut(): Promise<void> {
    await this.auth.signOut();
    await this.router.navigate(['/login']);
  }
}