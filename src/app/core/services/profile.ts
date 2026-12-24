import { Injectable, signal } from '@angular/core';
import { Supabase } from './supabase';
import { UserProfile, UserWorkspace } from '@app/core/models/profile.model';

@Injectable({
  providedIn: 'root',
})
export class Profile {
  public profile = signal<UserProfile | null>(null);
  public workspaces = signal<UserWorkspace[]>([]);
  public workspace = signal<UserWorkspace | null>(null);

  public constructor(
    private readonly supabase: Supabase
  ) {}

  public async loadProfile(): Promise<void> {
    const { data: { user }, error: userError } =
      await this.supabase.client.auth.getUser();

    if (userError || !user) {
      this.profile.set(null);
      this.workspaces.set([]);
      this.workspace.set(null);
      localStorage.removeItem('flowpilot-workspace');
      return;
    }

    const { data: profileData, error: profileError } =
      await this.supabase.client
        .from('profiles')
        .select('id, full_name, avatar_url')
        .eq('id', user.id)
        .maybeSingle();

    if (profileError) {
      throw profileError;
    }

    this.profile.set(profileData ?? {
      id: user.id,
      full_name: user.user_metadata['full_name'] ?? user.email ?? 'User',
      avatar_url: null,
    });
  }

  public get initials(): string {
    const name = this.profile()?.full_name ?? 'User';

    return name
      .split(' ')
      .filter(Boolean)
      .map((part) => part[0])
      .slice(0, 2)
      .join('')
      .toUpperCase();
  }
  
  public setWorkspaces(workspaces: UserWorkspace[]): void {
    this.workspaces.set(workspaces);

    const savedWorkspaceId = localStorage.getItem('flowpilot-workspace');

    const savedWorkspace = workspaces.find(
      (workspace) => workspace.workspace_id === savedWorkspaceId
    );

    if (savedWorkspace) {
      this.workspace.set(savedWorkspace);
    } else if (workspaces.length === 1) {
      this.selectWorkspace(workspaces[0].workspace_id);
    } else {
      this.workspace.set(null);
    }
  }

  public selectWorkspace(workspaceId: string): void {
    const selectedWorkspace = this.workspaces().find(
      (workspace) => workspace.workspace_id === workspaceId
    );

     if (selectedWorkspace) {
      this.workspace.set(selectedWorkspace);
      localStorage.setItem('flowpilot-workspace', workspaceId);
    }
  }
}