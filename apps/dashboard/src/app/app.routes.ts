import { Routes } from '@angular/router';
import { AuthGuard } from './core/guards/auth.guard';
import { LoginComponent } from './features/auth/login.component';
import { TaskListComponent } from './features/tasks/task-list.component';
import { AuditLogsComponent } from './features/audit/audit-logs.component';

export const routes: Routes = [
    { path: '', redirectTo: '/tasks', pathMatch: 'full' },
    { path: 'login', component: LoginComponent },
    { path: 'tasks', component: TaskListComponent, canActivate: [AuthGuard] },
    { path: 'audit-logs', component: AuditLogsComponent, canActivate: [AuthGuard] },
    { path: '**', redirectTo: '/tasks' },
];
