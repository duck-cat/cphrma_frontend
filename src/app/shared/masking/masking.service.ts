import { computed, Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class MaskingService {
  private readonly pendingRequests = signal(0);
  readonly visible = computed(() => this.pendingRequests() > 0);

  start(): void {
    this.pendingRequests.update((count) => count + 1);
  }

  finish(): void {
    this.pendingRequests.update((count) => count - 1);
  }
}
