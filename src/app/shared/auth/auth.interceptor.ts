import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AuthService, authUrl } from './auth.service';

export const authInterceptor: HttpInterceptorFn = (request, next) => {
  const url = request.url.split(/[?#]/, 1)[0];
  if (!url.startsWith(`${environment.apiUrl}/`) || url.startsWith(`${authUrl}/`)) {
    return next(request);
  }

  const auth = inject(AuthService);
  const router = inject(Router);
  const token = auth.session?.token;
  const authenticatedRequest = token
    ? request.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
    : request;
  return next(authenticatedRequest).pipe(tap({
    error: (error) => {
      if (error.status !== 401 || !router.url.startsWith('/home')) return;

      const currentToken = auth.session?.token;
      if (!currentToken || currentToken === token) {
        auth.clearSession();
        void router.navigate(['/login']);
      }
    },
  }));
};
