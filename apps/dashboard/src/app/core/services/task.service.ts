import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { CreateTaskDto, UpdateTaskDto, ITask } from '@task-mgmt/data';

@Injectable({
    providedIn: 'root',
})
export class TaskService {
    private readonly API_URL = 'http://localhost:3000/api/tasks';

    constructor(private http: HttpClient) { }

    getTasks(): Observable<ITask[]> {
        return this.http.get<ITask[]>(this.API_URL);
    }

    getTask(id: string): Observable<ITask> {
        return this.http.get<ITask>(`${this.API_URL}/${id}`);
    }

    createTask(task: CreateTaskDto): Observable<ITask> {
        return this.http.post<ITask>(this.API_URL, task);
    }

    updateTask(id: string, task: UpdateTaskDto): Observable<ITask> {
        return this.http.patch<ITask>(`${this.API_URL}/${id}`, task);
    }

    deleteTask(id: string): Observable<void> {
        return this.http.delete<void>(`${this.API_URL}/${id}`);
    }
}
