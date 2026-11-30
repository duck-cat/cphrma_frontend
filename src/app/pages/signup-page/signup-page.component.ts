import { Component, DestroyRef, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AbstractControl, FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { AuthService, authErrorMessage } from '../../shared/auth/auth.service';

@Component({
  selector: 'app-signup-page',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './signup-page.component.html',
  styleUrls: ['../login-page/login-page.component.css', '../../shared/auth/auth-form.css'],
})
export class SignupPageComponent {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  readonly form = inject(FormBuilder).nonNullable.group({
    email: ['', [Validators.required, Validators.email, Validators.maxLength(254)]],
    password: ['', [
      Validators.required,
      Validators.minLength(12),
      (control: AbstractControl<string>) => new TextEncoder().encode(control.value).length > 128 ? { passwordBytes: true } : null,
    ]],
  });
  submitting = false;
  errorMessage = '';

  submit(): void {
    if (this.form.invalid || this.submitting) return;

    this.errorMessage = '';
    this.submitting = true;
    this.auth.signup(this.form.getRawValue()).pipe(
      takeUntilDestroyed(this.destroyRef),
      finalize(() => this.submitting = false),
    ).subscribe({
      next: () => {
        void this.router.navigate(['/login'], { queryParams: { registered: true }, replaceUrl: true });
      },
      error: (error) => this.errorMessage = authErrorMessage(error, 'Could not create the account. Try again.'),
    });
  }
}
