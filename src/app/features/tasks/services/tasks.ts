import { Injectable } from '@angular/core';
import { Supabase } from '@app/core/services/supabase';
import { Profile } from '@app/core/services/profile';
import { Task, TaskStatus, TaskPriority } from '../models/task.model';

@Injectable({
  providedIn: 'root',
})
export class TasksService {
  public constructor(
    private readonly supabase: Supabase,
    private readonly profile: Profile
  ) {}

  // Get all tasks belonging to the selected workspace.
  public async getTasks(): Promise<Task[]> {
    const workspaceId = this.profile.workspace()?.workspace_id;

    if (!workspaceId) {
      return [];
    }

    const { data, error } = await this.supabase.client
      .from('tasks')
      .select('*, projects!inner(workspace_id)')
      .eq('projects.workspace_id', workspaceId)
      .order('position', { ascending: true });

    if (error) {
      throw error;
    }

    return (data ?? []).map(({ projects, ...task }) => task) as Task[];
  }

  // Create a task.
  public async createTask(task: {
    project_id: string;
    title: string;
    description?: string;
    status?: TaskStatus;
    priority?: TaskPriority;
    due_date?: string | null;
  }): Promise<void> {
    const { data: { user }, error: userError } =
      await this.supabase.client.auth.getUser();

    if (userError || !user) {
      throw new Error('You must be logged in to create a task.');
    }

    const { error } = await this.supabase.client
      .from('tasks')
      .insert({
        ...task,
        description: task.description ?? null,
        status: task.status ?? 'todo',
        priority: task.priority ?? 'medium',
        due_date: task.due_date ?? null,
        created_by: user.id,
      });

    if (error) {
      throw error;
    }
  }


  public async updateTask(
    taskId: string,
    updates: Partial<Pick<Task,
      'project_id' |
      'title' |
      'description' |
      'status' |
      'priority' |
      'assignee_id' |
      'due_date' |
      'position'
    >>
  ): Promise<void> {
    const { error } = await this.supabase.client
      .from('tasks')
      .update(updates)
      .eq('id', taskId);

    if (error) {
      throw error;
    }
  }

  // Delete a task.
  public async deleteTask(taskId: string): Promise<void> {
    const { error } = await this.supabase.client
      .from('tasks')
      .delete()
      .eq('id', taskId);

    if (error) {
      throw error;
    }
  }
}