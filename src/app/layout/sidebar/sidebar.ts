import { Component } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { Auth } from '@app/core/services/auth';
import { Profile } from '@app/core/services/profile';
import { CheckCheckIcon,
         ChevronDownIcon,
         CircleQuestionMarkIcon,
         FolderKanbanIcon, LayoutDashboardIcon,
         LogOutIcon, LucideAngularModule,
         PlusIcon, SettingsIcon,
         UsersIcon } from 'lucide-angular';

@Component({
  selector: 'app-sidebar',
  imports: [RouterLink, RouterLinkActive, LucideAngularModule],
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.css',
  standalone: true
})
export class Sidebar {
  public readonly LayoutDashboardIcon = LayoutDashboardIcon;
  public readonly FolderKanbanIcon = FolderKanbanIcon;
  public readonly CheckSquareIcon = CheckCheckIcon;
  public readonly SettingsIcon = SettingsIcon;
  public readonly UsersIcon = UsersIcon;
  public readonly CircleHelpIcon = CircleQuestionMarkIcon;
  public readonly ChevronDownIcon = ChevronDownIcon;
  public readonly PlusIcon = PlusIcon;
  public readonly LogOutIcon = LogOutIcon;

  public constructor(
    public readonly profile: Profile,
    private readonly auth: Auth,
    private readonly router: Router
  ) {}
  

  public async logout(): Promise<void> {
  const { error } = await this.auth.signOut();

  if (error) {
    console.error('Logout failed:', error.message);
    return;
  }

  await this.router.navigateByUrl('/login');
}
}
