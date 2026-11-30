import { HttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { appConfig } from './app.config';
import { TestBed } from '@angular/core/testing';
import { AppComponent } from './app.component';

describe('AppComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AppComponent],
      providers: [...appConfig.providers, provideHttpClientTesting()],
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it(`should have the 'cphrma-front' title`, () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    expect(app.title).toEqual('cphrma-front');
  });

  it('masks overlapping requests until they succeed, fail, or are canceled', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const http = TestBed.inject(HttpClient);
    const backend = TestBed.inject(HttpTestingController);
    const masking = () => {
      fixture.detectChanges();
      return fixture.nativeElement.querySelector('.masking-overlay');
    };

    expect(masking()).toBeNull();
    http.get('/api/first').subscribe();
    const first = backend.expectOne('/api/first');
    http.get('/api/second').subscribe({ error: () => {} });
    const second = backend.expectOne('/api/second');
    const subscription = http.get('/api/third').subscribe();
    const third = backend.expectOne('/api/third');
    expect(masking()).not.toBeNull();

    first.flush({});
    expect(masking()).not.toBeNull();
    second.flush(null, { status: 500, statusText: 'Server error' });
    expect(masking()).not.toBeNull();
    subscription.unsubscribe();
    expect(third.cancelled).toBeTrue();
    expect(masking()).toBeNull();
    backend.verify();
  });
});
