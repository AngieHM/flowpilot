import { Component, OnInit, signal } from '@angular/core';
import { BaseChartDirective } from 'ng2-charts';
import {
  Chart,
  ChartConfiguration,
  ChartData,
  ChartType,
  ArcElement,
  Tooltip,
  Legend,
  DoughnutController,
  BarController,
  BarElement,
  CategoryScale,
  LinearScale
} from 'chart.js';
import { ActivityIcon, AlertCircleIcon, CircleCheck, CircleCheckIcon, FolderKanbanIcon, LucideAngularModule } from 'lucide-angular';
import { RouterLink } from '@angular/router';
import { ProjectsService } from '../projects/services/projects';
import { Task } from '../tasks/models/task.model';
import { Project } from '../projects/models/project.model';
import { TasksService } from '../tasks/services/tasks';

Chart.register(
  DoughnutController,
  ArcElement,
  Tooltip,
  Legend,
  BarController,
  BarElement,
  CategoryScale,
  LinearScale
);

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [BaseChartDirective, LucideAngularModule, RouterLink],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class Dashboard implements OnInit {

 public get upcomingDeadlines() {
   const today = new Date();
   today.setHours(0, 0, 0, 0);

  return this.tasks
    .filter(task =>
      task.status !== 'done' &&
      task.due_date !== null &&
      new Date(task.due_date) >= today
    )
    .sort((a, b) =>
      new Date(a.due_date!).getTime() -
      new Date(b.due_date!).getTime()
    )
    .slice(0, 5)
    .map(task => {
      return ({
      title: task.title,
      project: this.projects.find(
        project => project.id === task.project_id
      )?.name ?? 'Unknown project',
      dueDate: new Date(task.due_date!).toLocaleDateString(),
      priority: task.priority.charAt(0).toUpperCase() +
        task.priority.slice(1),
    })
    });
  }

  public get recentActivity() {
    return [...this.tasks]
      .sort(
        (a, b) =>
          new Date(b.updated_at).getTime() -
          new Date(a.updated_at).getTime()
      )
      .slice(0, 5)
      .map(task => ({
        user: 'Workspace member',
        action: task.created_at === task.updated_at
          ? 'created a task'
          : 'updated a task',
        target: task.title,
        project: this.projects.find(
          project => project.id === task.project_id
        )?.name ?? 'Unknown project',
        time: this.getRelativeTime(task.updated_at),
        initials: 'WM',
      }));
  }

  public getRelativeTime(date: string): string {
    const difference = Date.now() - new Date(date).getTime();
    const minutes = Math.floor(difference / 60000);

    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes} minutes ago`;

    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours} hours ago`;

    const days = Math.floor(hours / 24);
    return `${days} days ago`;
  }

  public get stats() {
    const totalProjects = this.projects.length;

    const activeTasks = this.tasks.filter(
      task => task.status !== 'done'
    ).length;

    const completedTasks = this.tasks.filter(
      task => task.status === 'done'
    ).length;

    const overdueTasks = this.tasks.filter(
      task =>
        task.status !== 'done' &&
        task.due_date !== null &&
        new Date(task.due_date) < new Date(new Date().toDateString())
    ).length;

    return [
      {
        title: 'Total Projects',
        value: totalProjects,
        change: 'Across your workspace',
      },
      {
        title: 'Active Tasks',
        value: activeTasks,
        change: 'Not yet completed',
      },
      {
        title: 'Completed Tasks',
        value: completedTasks,
        change: 'Successfully completed',
      },
      {
        title: 'Overdue Tasks',
        value: overdueTasks,
        change: 'Needs attention',
      },
    ];
  }

  public get projectProgress() {
    return this.projects.map(project => ({
      name: project.name,
      category: project.status,
      progress: project.progress,
      color: project.color,
    }));
  }

  public readonly ActivityIcon = ActivityIcon;
  public readonly CircleCheckIcon = CircleCheckIcon;
  public readonly AlertCircleIcon = AlertCircleIcon;
  public readonly FolderKanbanIcon = FolderKanbanIcon;

  private readonly projectsSignal = signal<Project[]>([]);
  private readonly tasksSignal = signal<Task[]>([]);

  public get projects(): Project[] { return this.projectsSignal(); }
  public set projects(value: Project[]) { this.projectsSignal.set(value); }

  public get tasks(): Task[] { return this.tasksSignal(); }
  public set tasks(value: Task[]) { this.tasksSignal.set(value); }

  public isLoading = signal<boolean>(true);
  public errorMessage = '';

  public constructor(
    private readonly projectsService: ProjectsService,
    private readonly tasksService: TasksService
  ) {}

  public doughnutChartType: 'doughnut' = 'doughnut';

  public barChartType: 'bar' = 'bar';

  public get barChartData(): ChartData<'bar'> {
    const today = new Date();
    const dayOfWeek = today.getDay();
    const mondayOffset = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;

    const monday = new Date(today);
    monday.setDate(today.getDate() + mondayOffset);
    monday.setHours(0, 0, 0, 0);

    const labels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

    const counts = labels.map((_, index) => {
      const dayStart = new Date(monday);
      dayStart.setDate(monday.getDate() + index);

      const dayEnd = new Date(dayStart);
      dayEnd.setDate(dayStart.getDate() + 1);

      return this.tasks.filter(task => {
        const updatedAt = new Date(task.updated_at);

        return (
          task.status === 'done' &&
          updatedAt >= dayStart &&
          updatedAt < dayEnd
        );
      }).length;
    });

    return {
      labels,
      datasets: [
        {
          label: 'Completed tasks',
          data: counts,
          backgroundColor: '#8b5cf6',
          borderRadius: 6,
          barThickness: 24,
        },
      ],
    };
  }

  public barChartOptions: ChartConfiguration<'bar'>['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: {
          precision: 0,
        },
      },
    },
  };

  public get doughnutChartData(): ChartData<'doughnut'> {
    const todo = this.tasks.filter(task => task.status === 'todo').length;
    const inProgress = this.tasks.filter(task => task.status === 'in_progress').length;
    const review = this.tasks.filter(task => task.status === 'review').length;
    const done = this.tasks.filter(task => task.status === 'done').length;

    return {
      labels: ['To Do', 'In Progress', 'In Review', 'Completed'],
      datasets: [
        {
          data: [todo, inProgress, review, done],
          backgroundColor: ['#e2e8f0', '#38bdf8', '#f59e0b', '#8b5cf6'],
          hoverOffset: 8,
          borderWidth: 0,
        },
      ],
    };
  }

  public doughnutChartOptions: ChartConfiguration<'doughnut'>['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
      },
    },
    cutout: '72%',
  };

  public async ngOnInit(): Promise<void> {
    await this.loadDashboard();
  }

  public async loadDashboard(): Promise<void> {
    this.isLoading.set(true);
    this.errorMessage = '';

    try {
      const [projects, tasks] = await Promise.all([
        this.projectsService.getProjects(),
        this.tasksService.getTasks(),
      ]);

      this.projects = projects;
      this.tasks = tasks;
    } catch (error) {
      console.error('Error loading dashboard:', error);
      this.errorMessage = 'Unable to load dashboard data.';
    } finally {
      this.isLoading.set(false);
    }
  }
}