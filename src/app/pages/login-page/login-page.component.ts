import { Component, DestroyRef, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { AuthService, authErrorMessage } from '../../shared/auth/auth.service';

@Component({
  selector: 'app-login-page',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './login-page.component.html',
  styleUrls: ['./login-page.component.css', '../../shared/auth/auth-form.css'],
})
export class LoginPageComponent {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  readonly registered = inject(ActivatedRoute).snapshot.queryParamMap.get('registered') === 'true';
  readonly form = inject(FormBuilder).nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required],
    rememberMe: false,
  });
  submitting = false;
  errorMessage = '';

  submit(): void {
    if (this.form.invalid || this.submitting) return;

    const { email, password, rememberMe } = this.form.getRawValue();
    this.errorMessage = '';
    this.submitting = true;
    this.auth.login({ email, password }, rememberMe).pipe(
      takeUntilDestroyed(this.destroyRef),
      finalize(() => this.submitting = false),
    ).subscribe({
      next: () => { void this.router.navigate(['/home'], { replaceUrl: true }); },
      error: (error) => this.errorMessage = authErrorMessage(error, 'Could not sign in. Try again.'),
    });
  }
}
