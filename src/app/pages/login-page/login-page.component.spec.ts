import { HttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { NavigationEnd, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { filter, firstValueFrom } from 'rxjs';
import { environment } from '../../../environments/environment';
import { appConfig } from '../../app.config';
import { routes } from '../../app.routes';
import { AuthService } from '../../shared/auth/auth.service';
import { SignupPageComponent } from '../signup-page/signup-page.component';
import { LoginPageComponent } from './login-page.component';

@Component({ standalone: true, template: 'Home' })
class TestHomeComponent {}

describe('Authentication flow', () => {
  let backend: HttpTestingController;
  let router: Router;
  const credentials = { email: 'user@example.com', password: 'test-password-123' };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [...appConfig.providers, provideHttpClientTesting()],
    });
    TestBed.inject(AuthService).clearSession();
    backend = TestBed.inject(HttpTestingController);
    router = TestBed.inject(Router);
    const home = routes.find((route) => route.path === 'home')!;
    router.resetConfig([
      ...routes.filter((route) => route !== home),
      { path: 'home', canActivate: home.canActivate, component: TestHomeComponent },
    ]);
  });

  afterEach(() => {
    backend.verify();
    TestBed.inject(AuthService).clearSession();
  });

  it('registers an account and signs in before making protected requests', async () => {
    const harness = await RouterTestingHarness.create('/home');
    expect(router.url).toBe('/login');

    const signup = await harness.navigateByUrl('/signup', SignupPageComponent);
    signup.form.setValue(credentials);
    signup.submit();
    const registration = backend.expectOne(`${environment.apiUrl}/auth/signup`);
    expect(registration.request.method).toBe('POST');
    expect(registration.request.body).toEqual(credentials);
    const nextNavigation = () => firstValueFrom(router.events.pipe(filter((event) => event instanceof NavigationEnd)));
    const signedUp = nextNavigation();
    registration.flush({ status: 'success', data: { id: 7, email: credentials.email } });
    await signedUp;
    expect(router.url).toBe('/login?registered=true');

    const login = harness.routeDebugElement!.componentInstance as LoginPageComponent;
    expect(login.registered).toBeTrue();
    login.form.setValue({ ...credentials, rememberMe: false });
    login.submit();
    const rejected = backend.expectOne(`${environment.apiUrl}/auth/login`);
    rejected.flush({ message: 'Invalid email or password.' }, { status: 401, statusText: 'Unauthorized' });
    expect(login.errorMessage).toBe('Invalid email or password.');

    login.submit();
    const authenticated = backend.expectOne(`${environment.apiUrl}/auth/login`);
    expect(authenticated.request.method).toBe('POST');
    expect(authenticated.request.body).toEqual(credentials);
    const signedIn = nextNavigation();
    authenticated.flush({
      status: 'success', token: 'test-token', expiresIn: 3600,
      data: { id: 7, email: credentials.email },
    });
    await signedIn;
    expect(router.url).toBe('/home');

    const http = TestBed.inject(HttpClient);
    http.get('https://example.org/health').subscribe();
    const external = backend.expectOne('https://example.org/health');
    expect(external.request.headers.has('Authorization')).toBeFalse();
    external.flush({});

    http.get(`${environment.apiUrl}/inventory`).subscribe({ error: () => {} });
    const protectedRequest = backend.expectOne(`${environment.apiUrl}/inventory`);
    expect(protectedRequest.request.headers.get('Authorization')).toBe('Bearer test-token');
    const signedOut = nextNavigation();
    protectedRequest.flush({}, { status: 401, statusText: 'Unauthorized' });
    await signedOut;
    expect(router.url).toBe('/login');
    expect(TestBed.inject(AuthService).session).toBeNull();
  });
});
