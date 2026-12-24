import { Component, OnInit, signal } from '@angular/core';
import { Teams as TeamsService, TeamMember } from './services/teams';
import { DatePipe } from '@angular/common';

@Component({
  selector: 'app-teams',
  standalone: true,
  imports: [DatePipe],
  templateUrl: './teams.html',
  styleUrl: './teams.css',
})
export class Teams implements OnInit {
  public members = signal<TeamMember[]>([]);
  public isLoading = signal(true);
  public errorMessage = signal('');

  public constructor(
    private readonly teamsService: TeamsService
  ) {}

  public async ngOnInit(): Promise<void> {
    await this.loadMembers();
  }

  public async loadMembers(): Promise<void> {
    this.isLoading.set(true);
    this.errorMessage.set('');

    try {
      this.members.set(await this.teamsService.getMembers());
    } catch (error) {
      console.error('Error loading team members:', error);
      this.errorMessage.set('Unable to load team members.');
    } finally {
      this.isLoading.set(false);
    }
  }

  public getInitials(name: string): string {
    return name
      .split(' ')
      .map(part => part.charAt(0))
      .join('')
      .slice(0, 2)
      .toUpperCase();
  }
}