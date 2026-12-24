import { Component, signal } from '@angular/core';

interface HelpItem {
  question: string;
  answer: string;
}

@Component({
  selector: 'app-help',
  standalone: true,
  imports: [],
  templateUrl: './help.html',
  styleUrl: './help.css',
})
export class Help {
  public faqs: HelpItem[] = [
    {
      question: 'How do I create a project?',
      answer: 'Open Projects from the sidebar, select Create Project, enter the project details, and save.',
    },
    {
      question: 'How do I create a task?',
      answer: 'Open Tasks, select Create Task, choose a project, enter a title, set its priority and due date, and save.',
    },
    {
      question: 'How do I track project progress?',
      answer: 'Open Projects to see completion percentages based on task progress. You can also use the Board to track task statuses.',
    },
    {
      question: 'How do I manage my team?',
      answer: 'Open Teams to view workspace members and their roles. Team invitations will be available when invitation functionality is implemented.',
    },
    {
      question: 'Can I change my workspace name?',
      answer: 'Yes. Open Settings, edit the workspace name, and select Save Workspace.',
    },
    {
      question: 'Is my data saved?',
      answer: 'Projects, tasks, profiles, and workspace information are stored in your Supabase database.',
    },
  ];

  public activeFaq = signal<number | null>(null);

  public toggleFaq(index: number): void {
    this.activeFaq.update(current =>
      current === index ? null : index
    );
  }
}