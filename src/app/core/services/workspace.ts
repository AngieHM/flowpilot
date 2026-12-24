import { Injectable } from '@angular/core';
import { Supabase } from './supabase';
import { UserWorkspace } from '../models/profile.model';

@Injectable({
  providedIn: 'root',
})
export class Workspace {
  public constructor(
    private readonly supabase: Supabase
  ) {}

  public async getUserWorkspaces(): Promise<UserWorkspace[]> {
    const { data: { user }, error: userError } =
      await this.supabase.client.auth.getUser();

    if (userError || !user) {
      return [];
    }

    const { data, error } = await this.supabase.client
      .from('workspace_members')
      .select('workspace_id, role, workspaces(id, name)')
      .eq('user_id', user.id);

    if (error) {
      throw error;
    }

    return (data ?? []).map((membership) => ({
      workspace_id: membership.workspace_id,
      role: membership.role,
      workspaces: Array.isArray(membership.workspaces)
        ? membership.workspaces[0] ?? null
        : membership.workspaces ?? null,
    })) as UserWorkspace[];
  }

  public async createWorkspace(workspaceName: string) {
  const { data, error } = await this.supabase.client.rpc(
    'create_workspace',
    {
      workspace_name: workspaceName,
    }
  );

  if (error) {
    throw error;
  }

  return data;
}
}