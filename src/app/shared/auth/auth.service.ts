import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { tap } from 'rxjs';
import { environment } from '../../../environments/environment';

interface Credentials {
  email: string;
  password: string;
}

interface Account {
  id: number;
  email: string;
}

interface LoginResponse {
  token: string;
  expiresIn: number;
  data: Account;
}

interface Session {
  token: string;
  expiresAt: number;
  account: Account;
}

const sessionKey = 'cphrma.auth';
export const authUrl = `${environment.apiUrl}/auth`;

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);

  get session(): Session | null {
    const stored = sessionStorage.getItem(sessionKey) ?? localStorage.getItem(sessionKey);
    try {
      const session: Session | null = stored ? JSON.parse(stored) : null;
      if (session?.token && session.account?.email && session.expiresAt > Date.now()) {
        return session;
      }
    } catch {
      // Discard malformed session data.
    }
    if (stored !== null) this.clearSession();
    return null;
  }

  signup(credentials: Credentials) {
    return this.http.post<{ data: Account }>(`${authUrl}/signup`, credentials);
  }

  login(credentials: Credentials, rememberMe: boolean) {
    return this.http.post<LoginResponse>(`${authUrl}/login`, credentials).pipe(
      tap(({ token, expiresIn, data }) => {
        this.clearSession();
        const storage = rememberMe ? localStorage : sessionStorage;
        storage.setItem(sessionKey, JSON.stringify({
          token,
          expiresAt: Date.now() + expiresIn * 1000,
          account: data,
        }));
      }),
    );
  }

  clearSession(): void {
    sessionStorage.removeItem(sessionKey);
    localStorage.removeItem(sessionKey);
  }
}

export function authErrorMessage(error: HttpErrorResponse, fallback: string): string {
  return typeof error.error?.message === 'string' ? error.error.message : fallback;
}
