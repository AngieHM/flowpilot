import { Component, EventEmitter, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-create-project-modal',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './create-project-modal.html',
  styleUrl: './create-project-modal.css',
})
export class CreateProjectModal {
  @Output() public projectCreated = new EventEmitter<{
    name: string;
    description: string;
  }>();

  @Output() public modalClosed = new EventEmitter<void>();

  public projectName = '';
  public projectDescription = '';

  public close(): void {
    this.modalClosed.emit();
  }

  public submit(): void {
    const name = this.projectName.trim();

    if (!name) {
      return;
    }

    this.projectCreated.emit({
      name,
      description: this.projectDescription.trim(),
    });
  }
}