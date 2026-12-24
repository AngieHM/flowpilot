import { Component } from '@angular/core';
import { Profile } from '@app/core/services/profile';
import { BellIcon, LucideAngularModule } from 'lucide-angular';

@Component({
  selector: 'app-header',
  imports: [LucideAngularModule],
  templateUrl: './header.html',
  styleUrl: './header.css',
})
export class Header {

  public readonly BellIcon = BellIcon;

  public constructor(
    public readonly profile: Profile
  ) {}

}
