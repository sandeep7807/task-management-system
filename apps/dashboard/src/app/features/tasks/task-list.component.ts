import { Component, OnInit, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, FormsModule } from '@angular/forms';
import { TaskService } from '../../core/services/task.service';
import { AuthService } from '../../core/services/auth.service';
import { ThemeService } from '../../core/services/theme.service';
import { ITask, TaskStatus, TaskCategory, TaskPriority } from '@task-mgmt/data';
import { CdkDragDrop, DragDropModule, moveItemInArray, transferArrayItem } from '@angular/cdk/drag-drop';
import { RouterLink } from '@angular/router';

@Component({
// ... (imports remain the same)
    selector: 'app-task-list',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule, FormsModule, DragDropModule, RouterLink],
    template: `
    <div class="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-200">
      <!-- Header -->
      <header class="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div class="flex justify-between items-center">
            <div>
              <h1 class="text-2xl font-bold text-gray-900 dark:text-white">Task Manager</h1>
              <p class="text-sm text-gray-600 dark:text-gray-400 mt-1" *ngIf="currentUser">
                Welcome, {{ currentUser.email }} ({{ currentUser.role }})
              </p>
            </div>
            <div class="flex items-center gap-4">
              <button
                (click)="toggleTheme()"
                class="p-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-white rounded-full transition"
                title="Toggle Theme (Shift+T)"
              >
                <!-- Sun Icon -->
                <svg *ngIf="isDarkMode()" xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
                </svg>
                <!-- Moon Icon -->
                <svg *ngIf="!isDarkMode()" xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                </svg>
              </button>
              <a 
                *ngIf="canViewAuditLogs()"
                routerLink="/audit-logs" 
                class="text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 font-medium cursor-pointer"
              >
                Audit Logs
              </a>
              <button
                (click)="logout()"
                class="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      <main class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        <!-- Task Statistics / Progress -->
        <div class="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 mb-8 transition-colors duration-200">
            <h3 class="text-lg font-semibold text-gray-800 dark:text-white mb-2">Task Progress</h3>
            <div class="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-4">
                <div 
                    class="bg-blue-600 h-4 rounded-full transition-all duration-500"
                    [style.width.%]="itemCompletionPercentage"
                ></div>
            </div>
            <div class="flex justify-between mt-2 text-sm text-gray-600 dark:text-gray-400">
                <span>{{ doneTasks.length }} completed</span>
                <span>{{ itemCompletionPercentage | number:'1.0-0' }}% done</span>
                <span>{{ tasks.length }} total</span>
            </div>
        </div>

        <!-- Create Task Form -->
        <div class="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 mb-8 transition-colors duration-200">
          <h2 class="text-xl font-semibold text-gray-800 dark:text-white mb-4">{{ editingTaskId ? 'Edit Task' : 'Create New Task (Shift+N)' }}</h2>
          <form [formGroup]="taskForm" (ngSubmit)="onSubmit()" class="space-y-4">
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Title</label>
                <input
                  type="text"
                  formControlName="title"
                  class="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-colors"
                  placeholder="Enter task title"
                />
              </div>

              <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Category</label>
                <select
                  formControlName="category"
                  class="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-colors"
                >
                  <option value="work">Work</option>
                  <option value="personal">Personal</option>
                  <option value="shopping">Shopping</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Priority</label>
                <select
                  formControlName="priority"
                  class="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-colors"
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </div>

              <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Status</label>
                <select
                  formControlName="status"
                  class="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-colors"
                >
                  <option value="todo">To Do</option>
                  <option value="in_progress">In Progress</option>
                  <option value="done">Done</option>
                </select>
              </div>
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Description</label>
              <textarea
                formControlName="description"
                rows="3"
                class="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-colors"
                placeholder="Enter task description (optional)"
              ></textarea>
            </div>

            <div class="flex gap-2">
              <button
                type="submit"
                [disabled]="taskForm.invalid || loading"
                class="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition disabled:opacity-50"
              >
                {{ editingTaskId ? 'Update Task' : 'Create Task' }}
              </button>
              <button
                *ngIf="editingTaskId"
                type="button"
                (click)="cancelEdit()"
                class="px-6 py-2 bg-gray-500 hover:bg-gray-600 text-white rounded-lg transition"
              >
                Cancel (Esc)
              </button>
            </div>
          </form>
        </div>

        <!-- Filters and Sorting -->
        <div class="bg-white dark:bg-gray-800 rounded-lg shadow-md p-4 mb-6 transition-colors duration-200">
          <div class="flex flex-wrap gap-4 items-center justify-between">
            <div class="flex gap-4">
                <div>
                <label class="text-sm font-medium text-gray-700 dark:text-gray-300 mr-2">Filter by Category:</label>
                <select
                    [(ngModel)]="filterCategory"
                    (change)="applyFilters()"
                    class="px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg outline-none"
                >
                    <option value="">All</option>
                    <option value="work">Work</option>
                    <option value="personal">Personal</option>
                    <option value="shopping">Shopping</option>
                    <option value="other">Other</option>
                </select>
                </div>

                <div>
                <label class="text-sm font-medium text-gray-700 dark:text-gray-300 mr-2">Sort by:</label>
                <select
                    [(ngModel)]="sortBy"
                    (change)="applySort()"
                    class="px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg outline-none"
                >
                    <option value="createdAt">Date Created</option>
                    <option value="title">Title</option>
                    <option value="priority">Priority</option>
                </select>
                </div>
            </div>
            <div class="text-xs text-gray-500 dark:text-gray-400">
                Shortcuts: Shift+N (New), Shift+T (Theme), Esc (Cancel Edit)
            </div>
          </div>
        </div>

        <!-- Task Lists by Status -->
        <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
          <!-- To Do -->
          <div class="bg-white dark:bg-gray-800 rounded-lg shadow-md p-4 transition-colors duration-200">
            <h3 class="text-lg font-semibold text-gray-800 dark:text-white mb-4 flex items-center">
              <span class="w-3 h-3 bg-yellow-500 rounded-full mr-2"></span>
              To Do ({{ todoTasks.length }})
            </h3>
            <div
              cdkDropList
              #todoList="cdkDropList"
              [cdkDropListData]="todoTasks"
              [cdkDropListConnectedTo]="[inProgressList, doneList]"
              (cdkDropListDropped)="drop($event, 'todo')"
              class="space-y-3 min-h-[200px]"
            >
              <div
                *ngFor="let task of todoTasks; trackBy: trackByTaskId"
                cdkDrag
                [cdkDragData]="task"
                class="bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg p-4 cursor-move hover:shadow-md transition"
              >
                <div class="flex justify-between items-start mb-2">
                  <h4 class="font-semibold text-gray-900 dark:text-white">{{ task.title }}</h4>
                  <span
                    [class]="getPriorityClass(task.priority)"
                    class="text-xs px-2 py-1 rounded-full"
                  >
                    {{ task.priority }}
                  </span>
                </div>
                <p class="text-sm text-gray-600 dark:text-gray-300 mb-2" *ngIf="task.description">
                  {{ task.description }}
                </p>
                <div class="flex justify-between items-center">
                  <span class="text-xs text-gray-500 dark:text-gray-400">{{ task.category }}</span>
                  <div class="flex gap-2">
                    <button
                      (click)="updateTaskStatus(task, 'in_progress')"
                      class="text-xs px-2 py-1 bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-200 rounded hover:bg-blue-200 dark:hover:bg-blue-800"
                    >
                      Start
                    </button>
                    <button
                      *ngIf="canDelete()"
                      (click)="deleteTask(task.id)"
                      class="text-xs px-2 py-1 bg-red-100 dark:bg-red-900 text-red-700 dark:text-red-200 rounded hover:bg-red-200 dark:hover:bg-red-800"
                    >
                      Delete
                    </button>
                    <button
                      (click)="editTask(task)"
                      class="text-xs px-2 py-1 bg-gray-100 dark:bg-gray-600 text-gray-700 dark:text-gray-200 rounded hover:bg-gray-200 dark:hover:bg-gray-500"
                    >
                      Edit
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- In Progress -->
          <div class="bg-white dark:bg-gray-800 rounded-lg shadow-md p-4 transition-colors duration-200">
            <h3 class="text-lg font-semibold text-gray-800 dark:text-white mb-4 flex items-center">
              <span class="w-3 h-3 bg-blue-500 rounded-full mr-2"></span>
              In Progress ({{ inProgressTasks.length }})
            </h3>
            <div
              cdkDropList
              #inProgressList="cdkDropList"
              [cdkDropListData]="inProgressTasks"
              [cdkDropListConnectedTo]="[todoList, doneList]"
              (cdkDropListDropped)="drop($event, 'in_progress')"
              class="space-y-3 min-h-[200px]"
            >
              <div
                *ngFor="let task of inProgressTasks; trackBy: trackByTaskId"
                cdkDrag
                [cdkDragData]="task"
                class="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4 cursor-move hover:shadow-md transition"
              >
                <div class="flex justify-between items-start mb-2">
                  <h4 class="font-semibold text-gray-900 dark:text-white">{{ task.title }}</h4>
                  <span
                    [class]="getPriorityClass(task.priority)"
                    class="text-xs px-2 py-1 rounded-full"
                  >
                    {{ task.priority }}
                  </span>
                </div>
                <p class="text-sm text-gray-600 dark:text-gray-300 mb-2" *ngIf="task.description">
                  {{ task.description }}
                </p>
                <div class="flex justify-between items-center">
                  <span class="text-xs text-gray-500 dark:text-gray-400">{{ task.category }}</span>
                  <div class="flex gap-2">
                    <button
                      (click)="updateTaskStatus(task, 'done')"
                      class="text-xs px-2 py-1 bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-200 rounded hover:bg-green-200 dark:hover:bg-green-800"
                    >
                      Complete
                    </button>
                    <button
                      *ngIf="canDelete()"
                      (click)="deleteTask(task.id)"
                      class="text-xs px-2 py-1 bg-red-100 dark:bg-red-900 text-red-700 dark:text-red-200 rounded hover:bg-red-200 dark:hover:bg-red-800"
                    >
                      Delete
                    </button>
                    <button
                      (click)="editTask(task)"
                      class="text-xs px-2 py-1 bg-gray-100 dark:bg-gray-600 text-gray-700 dark:text-gray-200 rounded hover:bg-gray-200 dark:hover:bg-gray-500"
                    >
                      Edit
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Done -->
          <div class="bg-white dark:bg-gray-800 rounded-lg shadow-md p-4 transition-colors duration-200">
            <h3 class="text-lg font-semibold text-gray-800 dark:text-white mb-4 flex items-center">
              <span class="w-3 h-3 bg-green-500 rounded-full mr-2"></span>
              Done ({{ doneTasks.length }})
            </h3>
            <div
              cdkDropList
              #doneList="cdkDropList"
              [cdkDropListData]="doneTasks"
              [cdkDropListConnectedTo]="[todoList, inProgressList]"
              (cdkDropListDropped)="drop($event, 'done')"
              class="space-y-3 min-h-[200px]"
            >
              <div
                *ngFor="let task of doneTasks; trackBy: trackByTaskId"
                cdkDrag
                [cdkDragData]="task"
                class="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-4 cursor-move hover:shadow-md transition opacity-75"
              >
                <div class="flex justify-between items-start mb-2">
                  <h4 class="font-semibold text-gray-900 dark:text-white line-through">{{ task.title }}</h4>
                  <span
                    [class]="getPriorityClass(task.priority)"
                    class="text-xs px-2 py-1 rounded-full"
                  >
                    {{ task.priority }}
                  </span>
                </div>
                <p class="text-sm text-gray-600 dark:text-gray-300 mb-2" *ngIf="task.description">
                  {{ task.description }}
                </p>
                <div class="flex justify-between items-center">
                  <span class="text-xs text-gray-500 dark:text-gray-400">{{ task.category }}</span>
                  <div class="flex gap-2">
                    <button
                        *ngIf="canDelete()"
                        (click)="deleteTask(task.id)"
                        class="text-xs px-2 py-1 bg-red-100 dark:bg-red-900 text-red-700 dark:text-red-200 rounded hover:bg-red-200 dark:hover:bg-red-800"
                    >
                        Delete
                    </button>
                    <button
                        (click)="editTask(task)"
                        class="text-xs px-2 py-1 bg-gray-100 dark:bg-gray-600 text-gray-700 dark:text-gray-200 rounded hover:bg-gray-200 dark:hover:bg-gray-500"
                    >
                        Edit
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
    `,
    styles: [`
      .cdk-drag-preview {
        box-shadow: 0 5px 15px rgba(0, 0, 0, 0.3);
        opacity: 0.8;
      }

      .cdk-drag-placeholder {
        opacity: 0.5;
      }

      .cdk-drag-animating {
        transition: transform 250ms cubic-bezier(0, 0, 0.2, 1);
      }

      .cdk-drop-list-dragging .cdk-drag {
        transition: transform 250ms cubic-bezier(0, 0, 0.2, 1);
      }
    `],
})
export class TaskListComponent implements OnInit {
    tasks: ITask[] = [];
    filteredTasks: ITask[] = [];
    todoTasks: ITask[] = [];
    inProgressTasks: ITask[] = [];
    doneTasks: ITask[] = [];
    taskForm: FormGroup;
    loading = false;
    currentUser: any;
    filterCategory = '';
    sortBy = 'createdAt';
    editingTaskId: string | null = null;
    itemCompletionPercentage = 0;

    constructor(
        private fb: FormBuilder,
        private taskService: TaskService,
        private authService: AuthService,
        private themeService: ThemeService
    ) {
        this.taskForm = this.fb.group({
            title: ['', Validators.required],
            description: [''],
            status: ['todo', Validators.required],
            category: ['work', Validators.required],
            priority: ['medium', Validators.required],
        });

        this.currentUser = this.authService.getCurrentUser();
    }

    ngOnInit(): void {
        this.loadTasks();
    }

    loadTasks(): void {
        this.taskService.getTasks().subscribe({
            next: (tasks) => {
                this.tasks = tasks;
                this.applyFilters();
            },
            error: (error) => console.error('Error loading tasks:', error),
        });
    }

    onSubmit(): void {
        if (this.taskForm.valid) {
            this.loading = true;
            
            if (this.editingTaskId) {
                this.taskService.updateTask(this.editingTaskId, this.taskForm.value).subscribe({
                    next: () => {
                        this.cancelEdit();
                        this.loadTasks();
                        this.loading = false;
                    },
                    error: (error) => {
                        console.error('Error updating task:', error);
                        this.loading = false;
                    }
                });
            } else {
                this.taskService.createTask(this.taskForm.value).subscribe({
                    next: () => {
                        this.resetForm();
                        this.loadTasks();
                        this.loading = false;
                    },
                    error: (error) => {
                        console.error('Error creating task:', error);
                        this.loading = false;
                    },
                });
            }
        }
    }

    editTask(task: ITask): void {
        this.editingTaskId = task.id;
        this.taskForm.patchValue({
            title: task.title,
            description: task.description,
            status: task.status,
            category: task.category,
            priority: task.priority
        });
        // Scroll to form
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    cancelEdit(): void {
        this.editingTaskId = null;
        this.resetForm();
    }

    resetForm(): void {
        this.taskForm.reset({
            status: 'todo',
            category: 'work',
            priority: 'medium',
        });
    }

    updateTaskStatus(task: ITask, newStatus: string): void {
        this.taskService.updateTask(task.id, { status: newStatus as any }).subscribe({
            next: () => this.loadTasks(),
            error: (error) => console.error('Error updating task:', error),
        });
    }

    deleteTask(id: string): void {
        if (confirm('Are you sure you want to delete this task?')) {
            this.taskService.deleteTask(id).subscribe({
                next: () => this.loadTasks(),
                error: (error) => console.error('Error deleting task:', error),
            });
        }
    }

    drop(event: CdkDragDrop<ITask[]>, newStatus: string): void {
        if (event.previousContainer === event.container) {
            moveItemInArray(event.container.data, event.previousIndex, event.currentIndex);
        } else {
            const task = event.item.data as ITask;
            transferArrayItem(
                event.previousContainer.data,
                event.container.data,
                event.previousIndex,
                event.currentIndex,
            );
            this.updateTaskStatus(task, newStatus);
        }
    }

    applyFilters(): void {
        this.filteredTasks = this.filterCategory
            ? this.tasks.filter((task) => task.category === this.filterCategory)
            : [...this.tasks];
        
        this.applySort();
    }

    applySort(): void {
        this.filteredTasks.sort((a, b) => {
            if (this.sortBy === 'title') {
                return a.title.localeCompare(b.title);
            } else if (this.sortBy === 'priority') {
                const priorityOrder = { high: 3, medium: 2, low: 1 };
                return priorityOrder[b.priority] - priorityOrder[a.priority];
            } else {
                return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
            }
        });

        // Distribute to specific arrays
        this.todoTasks = this.filteredTasks.filter(t => t.status === 'todo');
        this.inProgressTasks = this.filteredTasks.filter(t => t.status === 'in_progress');
        this.doneTasks = this.filteredTasks.filter(t => t.status === 'done');

        // Calculate progress
        const total = this.tasks.length;
        this.itemCompletionPercentage = total > 0 ? (this.doneTasks.length / total) * 100 : 0;
    }

    getPriorityClass(priority: string): string {
        const classes: { [key: string]: string } = {
            high: 'bg-red-100 text-red-700',
            medium: 'bg-yellow-100 text-yellow-700',
            low: 'bg-green-100 text-green-700',
        };
        return classes[priority] || classes['medium'];
    }

    canDelete(): boolean {
        return this.authService.hasRole(['Owner', 'Admin']);
    }

    logout(): void {
        this.authService.logout();
    }

    canViewAuditLogs(): boolean {
        return this.authService.hasRole(['Owner', 'Admin']);
    }

    trackByTaskId(index: number, task: ITask): string {
        return task.id;
    }

    toggleTheme(): void {
        this.themeService.toggleTheme();
    }

    isDarkMode(): boolean {
        return this.themeService.isDarkMode();
    }

    @HostListener('window:keydown', ['$event'])
    handleKeyboardEvent(event: KeyboardEvent) {
        // Shift + N: Focus new task input
        if (event.shiftKey && event.key === 'N') {
            event.preventDefault();
            const titleInput = document.querySelector('input[formControlName="title"]') as HTMLElement;
            titleInput?.focus();
        }

        // Escape: Cancel edit
        if (event.key === 'Escape' && this.editingTaskId) {
            this.cancelEdit();
        }

        // Shift + T: Toggle theme
        if (event.shiftKey && event.key === 'T') {
            event.preventDefault();
            this.toggleTheme();
        }
    }
}
