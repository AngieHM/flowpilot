export interface UserProfile {
  id: string;
  full_name: string;
  avatar_url: string | null;
}

export interface UserWorkspace {
  workspace_id: string;
  role: 'owner' | 'admin' | 'member';
  workspaces: {
    id: string;
    name: string;
  };
}