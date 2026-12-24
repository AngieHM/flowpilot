import { Injectable } from '@angular/core';
import { Supabase } from '@app/core/services/supabase';
import { Profile } from '@app/core/services/profile';

export interface TeamMember {
  id: string;
  full_name: string;
  avatar_url: string | null;
  role: 'owner' | 'admin' | 'member';
  joined_at: string;
}

@Injectable({
  providedIn: 'root',
})
export class Teams {
  public constructor(
    private readonly supabase: Supabase,
    private readonly profile: Profile
  ) {}

  public async getMembers(): Promise<TeamMember[]> {
    const workspaceId = this.profile.workspace()?.workspace_id;

    if (!workspaceId) {
      return [];
    }

    const { data: memberships, error } = await this.supabase.client
      .from('workspace_members')
      .select('user_id, role, joined_at')
      .eq('workspace_id', workspaceId);

    if (error) throw error;

    if (!memberships?.length) {
      return [];
    }

    const userIds = memberships.map(member => member.user_id);

    const { data: profiles, error: profilesError } =
      await this.supabase.client
        .from('profiles')
        .select('id, full_name, avatar_url')
        .in('id', userIds);

    if (profilesError) throw profilesError;

    return memberships.map(member => {
      const profile = profiles?.find(item => item.id === member.user_id);

      return {
        id: member.user_id,
        full_name: profile?.full_name ?? 'Workspace member',
        avatar_url: profile?.avatar_url ?? null,
        role: member.role,
        joined_at: member.joined_at,
      };
    });
  }
}