import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
    // Get the token from local storage directly to avoid circular dependency
    const token = localStorage.getItem('access_token');

    const router = inject(Router);

    // Clone the request and add the authorization header if token exists
    const authReq = token
        ? req.clone({
              setHeaders: {
                  Authorization: `Bearer ${token}`,
              },
          })
        : req;

    return next(authReq).pipe(
        catchError((error: HttpErrorResponse) => {
            if (error.status === 401) {
                // Unauthorized - redirect to login
                localStorage.removeItem('access_token');
                router.navigate(['/login']);
            }
            return throwError(() => error);
        })
    );
};
