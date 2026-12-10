import {
    HttpClient,
    HttpErrorResponse,
    HttpEvent,
    HttpHandler,
    HttpInterceptor,
    HttpRequest,
  } from '@angular/common/http';
  import { Injectable, Injector } from '@angular/core';
  import { Router } from '@angular/router';
  import { Observable, throwError } from 'rxjs';
  import { catchError, finalize, shareReplay, switchMap } from 'rxjs/operators';
  import { AuthenticationSharedService } from '../services/authentication/authentication-shared.service';
  
  /**
   * Intercepts HTTP requests to attach `withCredentials` when needed and
   * handles 401 Unauthorized responses (attempting IMS session restore or
   * invalidating stale local auth state and redirecting to `/login`).
   */
  @Injectable()
  export class HeaderInterceptor implements HttpInterceptor {
    private restoreInFlight$: Observable<any> | null = null;

    constructor(private injector: Injector) {}

    intercept(request: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
      if (!request.headers.has('Content-Type')) {
        request = request.clone({
          withCredentials: true
        });
      }

      return next.handle(request).pipe(
        catchError((error: HttpErrorResponse) => {
          if (error.status !== 401 || this.shouldSkip401Handling(request.url)) {
            return throwError(() => error);
          }

          const authService = this.injector.get(AuthenticationSharedService);
          if (!authService.isLoggedIn()) {
            return throwError(() => error);
          }

          if (authService.isImsSession() && authService.isImsSessionValid()) {
            return this.restoreImsSession().pipe(
              switchMap(() => next.handle(request)),
              catchError((restoreError) => {
                this.handleSessionExpired(authService);
                return throwError(() => restoreError);
              })
            );
          }

          this.handleSessionExpired(authService);
          return throwError(() => error);
        })
      );
    }

    private shouldSkip401Handling(url: string): boolean {
      return (
        url.includes('/app/authentication') ||
        url.includes('/app/logout') ||
        url.includes('/api/auth/restore') ||
        url.includes('/api/account') ||
        url.includes('/ims-api/')
      );
    }

    private restoreImsSession(): Observable<any> {
      if (!this.restoreInFlight$) {
        const http = this.injector.get(HttpClient);
        this.restoreInFlight$ = http
          .post('/api/auth/restore', {}, { withCredentials: true })
          .pipe(
            shareReplay(1),
            finalize(() => {
              this.restoreInFlight$ = null;
            })
          );
      }
      return this.restoreInFlight$;
    }

    private handleSessionExpired(authService: AuthenticationSharedService): void {
      const router = this.injector.get(Router);
      authService.invalidate();
      const currentUrl = router.url;
      if (
        currentUrl &&
        !currentUrl.startsWith('/login') &&
        !currentUrl.startsWith('/landing')
      ) {
        sessionStorage.setItem('redirectAfterLogin', currentUrl);
      }
      router.navigate(['/login']);
    }
  }