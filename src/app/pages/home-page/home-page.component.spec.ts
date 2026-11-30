import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { DialogService } from 'primeng/dynamicdialog';

import { AuthService } from '../../shared/auth/auth.service';
import { routes } from '../../app.routes';
import { HomePageComponent } from './home-page.component';

describe('HomePageComponent', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter(routes),
        { provide: AuthService, useValue: { session: { token: 'test-token' } } },
        provideHttpClient(),
        provideHttpClientTesting(),
        provideNoopAnimations(),
      ],
    });
  });

  it('opens the active outlet page\'s Add form and hides the action on Orders', async () => {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/home/inventory', HomePageComponent);
    expect(TestBed.inject(Router).url).toBe('/home/inventory');
    const dialog = harness.routeDebugElement!.injector.get(DialogService);
    const open = spyOn(dialog, 'open');
    const addButton = () => {
      harness.detectChanges();
      return harness.routeNativeElement!.querySelector<HTMLButtonElement>('.top-bar-right button');
    };

    addButton()!.click();
    expect(open.calls.mostRecent().args[1].header).toBe('Add Inventory');

    await harness.navigateByUrl('/home/supplier', HomePageComponent);
    expect(open).toHaveBeenCalledTimes(1);
    addButton()!.click();
    expect(open.calls.mostRecent().args[1].header).toBe('Add Supplier');

    await harness.navigateByUrl('/home/order', HomePageComponent);
    expect(addButton()).toBeNull();

    await harness.navigateByUrl('/home/supplier', HomePageComponent);
    expect(open).toHaveBeenCalledTimes(2);
    addButton()!.click();
    expect(open).toHaveBeenCalledTimes(3);
  });
});
