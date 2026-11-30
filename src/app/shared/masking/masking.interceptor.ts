import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { defer, finalize } from 'rxjs';
import { MaskingService } from './masking.service';

export const maskingInterceptor: HttpInterceptorFn = (request, next) => {
  const masking = inject(MaskingService);

  return defer(() => {
    masking.start();
    return next(request);
  }).pipe(finalize(() => masking.finish()));
};
