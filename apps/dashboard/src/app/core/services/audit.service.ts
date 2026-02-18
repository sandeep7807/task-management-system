import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface AuditLog {
    id: string;
    userId: string;
    action: string;
    resource: string;
    resourceId: string;
    metadata: any;
    timestamp: string;
    user?: {
        email: string;
    };
}

@Injectable({
    providedIn: 'root',
})
export class AuditService {
    private readonly API_URL = 'http://localhost:3000/api';

    constructor(private http: HttpClient) { }

    getAuditLogs(): Observable<AuditLog[]> {
        return this.http.get<AuditLog[]>(`${this.API_URL}/audit-log`);
    }
}
