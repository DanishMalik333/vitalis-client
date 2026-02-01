import { Injectable } from '@angular/core';
import { HttpInterceptor, HttpRequest, HttpHandler, HttpEvent } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../environment/environment';

@Injectable()
export class ApiInterceptor implements HttpInterceptor {
  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    const isApiCall = req.url.startsWith('/api') || req.url.startsWith(environment.apiBaseUrl);
    let url = req.url;
    if (req.url.startsWith('/api')) {
      url = environment.apiBaseUrl + req.url;
    }

    const cloned = req.clone({
      url,
      withCredentials: isApiCall // only when backend expects cookies
      // do NOT add Authorization headers from localStorage here; prefer secure cookie auth
    });
    return next.handle(cloned);
  }
}
