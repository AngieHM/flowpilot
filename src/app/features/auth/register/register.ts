import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Auth } from '@app/core/services/auth';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [FormsModule, RouterLink],
  templateUrl: './register.html',
  styleUrl: './register.css',
})
export class Register {
  public fullName = '';
  public email = '';
  public password = '';

  public successMessage = signal('');
  public errorMessage = signal('');
  public isLoading = signal(false);

  public constructor(
    private readonly auth: Auth,
    private readonly router: Router
  ) {}

  public async onSubmit(): Promise<void> {
    if (this.password.length < 8) {
      this.errorMessage.set('Password must be at least 8 characters long.');
      return;
    }

    this.errorMessage.set('');
    this.successMessage.set('');
    this.isLoading.set(true);

    try {
      const { error } = await this.auth.signUp(
        this.email,
        this.password,
        this.fullName
      );

      if (error) {
        this.errorMessage.set(error.message);
        return;
      }

      this.successMessage.set('Account created! Check your email to confirm your account.');
    } catch {
      this.errorMessage.set('Something went wrong. Please try again.');
    } finally {
      this.isLoading.set(false);
    }
  }
}