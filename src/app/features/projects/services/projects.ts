import { Injectable } from '@angular/core';
import { Supabase } from '@app/core/services/supabase';
import { Profile } from '@app/core/services/profile';
import { Project } from '../models/project.model';

@Injectable({
  providedIn: 'root',
})
export class ProjectsService {
  public constructor(
    private readonly supabase: Supabase,
    private readonly profile: Profile
  ) {}

  public async getProjects(): Promise<Project[]> {
    const workspaceId = this.profile.workspace()?.workspace_id;

    if (!workspaceId) {
      return [];
    }

    const { data, error } = await this.supabase.client
      .from('projects')
      .select(`
        *,
        tasks (
          id,
          progress,
          status
        )
      `)
      .eq('workspace_id', workspaceId)
      .order('created_at', { ascending: false });

    if (error) {
      throw error;
    }

    return (data ?? []).map((project: any) => {
      const tasks = project.tasks ?? [];
      const totalTasks = tasks.length;

      const tasksCompleted = tasks.filter(
        (task:any) => task.status === 'done'
      ).length;

      const progress = totalTasks > 0
        ? Math.round(
            tasks.reduce(
              (sum: any, task: any) => sum + (task.status === 'done' ? 100 : task.progress),
              0
            ) / totalTasks
          )
        : 0;

      return {
        id: project.id,
        name: project.name,
        description: project.description ?? '',
        status: this.mapStatus(project.status),
        progress,
        tasksCompleted,
        totalTasks,
        color: `bg-${project.color}-500`,
      };
    });
  }

  private mapStatus(status: string): Project['status'] {
    switch (status) {
      case 'in_progress':
        return 'In Progress';
      case 'completed':
        return 'Completed';
      default:
        return 'Planning';
    }
  }

  public async createProject(
    name: string,
    description: string
  ): Promise<void> {
    const workspaceId = this.profile.workspace()?.workspace_id;

    const { data: { user }, error: userError } =
      await this.supabase.client.auth.getUser();

    if (userError || !user || !workspaceId) {
      throw new Error('User or workspace not found.');
    }

    const { error } = await this.supabase.client
      .from('projects')
      .insert({
        name,
        description,
        workspace_id: workspaceId,
        created_by: user.id,
        status: 'planning',
        color: 'violet',
      });

    if (error) {
      throw error;
    }
  }

  public async getProjectById(projectId: string): Promise<Project | null> {
    const workspaceId = this.profile.workspace()?.workspace_id;

    if (!workspaceId) {
      return null;
    }

    const { data, error } = await this.supabase.client
      .from('projects')
      .select(`
        *,
        tasks (
          id,
          progress,
          status
        )
      `)
      .eq('id', projectId)
      .eq('workspace_id', workspaceId)
      .maybeSingle();

    if (error) {
      throw error;
    }

    if (!data) {
      return null;
    }

    const tasks = data.tasks ?? [];
    const totalTasks = tasks.length;

    const tasksCompleted = tasks.filter(
      (task:any) => task.status === 'done'
    ).length;

    const progress = totalTasks > 0
      ? Math.round(
          tasks.reduce(
            (sum:any, task:any) => sum + (task.status === 'done' ? 100 : task.progress),
            0
          ) / totalTasks
        )
      : 0;

    return {
      id: data.id,
      name: data.name,
      description: data.description ?? '',
      status: this.mapStatus(data.status),
      progress,
      tasksCompleted,
      totalTasks,
      color: `bg-${data.color}-500`,
    };
  }

  public async updateProjectStatus(
    projectId: string,
    status: 'planning' | 'in_progress' | 'completed'
  ): Promise<void> {
    const workspaceId = this.profile.workspace()?.workspace_id;

    if (!workspaceId) {
      throw new Error('No active workspace selected.');
    }

    const { error } = await this.supabase.client
      .from('projects')
      .update({ status })
      .eq('id', projectId)
      .eq('workspace_id', workspaceId);

    if (error) {
      throw error;
    }
  }

  public async deleteProject(projectId: string): Promise<void> {
    const workspaceId = this.profile.workspace()?.workspace_id;

    if (!workspaceId) {
      throw new Error('No active workspace selected.');
    }

    const { error } = await this.supabase.client
      .from('projects')
      .delete()
      .eq('id', projectId)
      .eq('workspace_id', workspaceId);

    if (error) {
      throw error;
    }
  }
}