import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { Router } from '@angular/router';
import { LoginDto, RegisterDto, AuthResponseDto } from '@task-mgmt/data';

@Injectable({
    providedIn: 'root',
})
export class AuthService {
    private readonly API_URL = 'http://localhost:3000/api';
    private currentUserSubject = new BehaviorSubject<any>(null);
    public currentUser$ = this.currentUserSubject.asObservable();

    constructor(
        private http: HttpClient,
        private router: Router
    ) {
        // Load user from localStorage on init
        const token = this.getToken();
        const user = this.getStoredUser();
        if (token && user) {
            this.currentUserSubject.next(user);
        }
    }

    login(credentials: LoginDto): Observable<AuthResponseDto> {
        return this.http
            .post<AuthResponseDto>(`${this.API_URL}/auth/login`, credentials)
            .pipe(
                tap((response) => {
                    this.setSession(response);
                })
            );
    }

    register(data: RegisterDto): Observable<AuthResponseDto> {
        return this.http
            .post<AuthResponseDto>(`${this.API_URL}/auth/register`, data)
            .pipe(
                tap((response) => {
                    this.setSession(response);
                })
            );
    }

    logout(): void {
        localStorage.removeItem('access_token');
        localStorage.removeItem('current_user');
        this.currentUserSubject.next(null);
        this.router.navigate(['/login']);
    }

    isAuthenticated(): boolean {
        const token = this.getToken();
        return !!token;
    }

    getToken(): string | null {
        return localStorage.getItem('access_token');
    }

    getCurrentUser(): any {
        return this.currentUserSubject.value;
    }

    hasRole(roles: string[]): boolean {
        const user = this.getCurrentUser();
        return user && roles.includes(user.role);
    }

    private setSession(authResult: AuthResponseDto): void {
        localStorage.setItem('access_token', authResult.access_token);
        localStorage.setItem('current_user', JSON.stringify(authResult.user));
        this.currentUserSubject.next(authResult.user);
    }

    private getStoredUser(): any {
        const userStr = localStorage.getItem('current_user');
        return userStr ? JSON.parse(userStr) : null;
    }
}
