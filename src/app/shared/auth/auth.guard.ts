import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from './auth.service';

export const requireSession: CanActivateFn = () =>
  inject(AuthService).session ? true : inject(Router).createUrlTree(['/login']);
